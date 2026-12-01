"""Deterministic gate validating snapshot budget (<= 5 MB), SHA-256, ZSTD, and zero PII."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from collections.abc import Sequence
from pathlib import Path
from typing import Any

import pyarrow.parquet as pq

EXIT_SUCCESS = 0
EXIT_VIOLATIONS = 1
EXIT_ERROR = 2
DEFAULT_MAX_BYTES = 5 * 1024 * 1024

EMAIL_RE = re.compile(r"\b[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b")
SECRET_RE = re.compile(r"(?:AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,})")
CPF_RAW_RE = re.compile(r"(?<!\d)\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)")


class CLIUsageError(ValueError):
    """Raised on invalid CLI arguments or missing manifest."""


class _BudgetParser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        raise CLIUsageError(message)


def _configure_stdio() -> None:
    for stream in (sys.stdout, sys.stderr):
        reconfigure = getattr(stream, "reconfigure", None)
        if callable(reconfigure):
            reconfigure(encoding="utf-8", errors="replace")


def _sha256_file(file_path: Path) -> str:
    digest = hashlib.sha256()
    with file_path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _scan_text_for_pii(text: str, origin: str) -> list[str]:
    issues: list[str] = []
    for match in EMAIL_RE.finditer(text):
        domain = match.group(1).lower()
        if not domain.endswith(".invalid"):
            issues.append(f"PII email detected in {origin}: '{match.group(0)}'")
    if SECRET_RE.search(text):
        issues.append(f"Potential secret token detected in {origin}")
    if CPF_RAW_RE.search(text):
        issues.append(f"Formatted CPF pattern detected in {origin}")
    return issues


def _verify_parquet_zstd_and_pii(file_path: Path) -> list[str]:
    issues: list[str] = []
    pf = pq.ParquetFile(file_path)
    meta = pf.metadata
    for rg_idx in range(meta.num_row_groups):
        row_group = meta.row_group(rg_idx)
        for col_idx in range(row_group.num_columns):
            codec = row_group.column(col_idx).compression
            if codec != "ZSTD":
                issues.append(f"{file_path.name} column {col_idx} uses '{codec}', expected 'ZSTD'")

    table = pf.read()
    for col_name in table.column_names:
        values = table[col_name].to_pylist()
        for val in values:
            if isinstance(val, str):
                issues.extend(_scan_text_for_pii(val, f"{file_path.name}:{col_name}"))
    return issues


def validate_snapshots(snapshots_dir: Path, max_bytes: int = DEFAULT_MAX_BYTES) -> list[str]:
    """Return list of compliance/integrity issues; empty list means pass."""
    manifest_path = snapshots_dir / "manifest.json"
    if not manifest_path.is_file():
        raise CLIUsageError(f"Missing manifest.json in {snapshots_dir}")

    manifest: dict[str, Any] = json.loads(manifest_path.read_text(encoding="utf-8"))
    artifacts = manifest.get("artifacts")
    if not isinstance(artifacts, list) or not artifacts:
        return ["Manifest contains no artifacts."]

    issues: list[str] = []
    total_bytes = 0
    for entry in artifacts:
        rel_path = str(entry.get("path", ""))
        file_path = snapshots_dir / rel_path
        if not file_path.is_file():
            issues.append(f"Missing artifact listed in manifest: {rel_path}")
            continue

        actual_bytes = file_path.stat().st_size
        total_bytes += actual_bytes
        if actual_bytes != entry.get("bytes"):
            issues.append(f"Size mismatch for {rel_path}: expected {entry.get('bytes')}, got {actual_bytes}")

        actual_hash = _sha256_file(file_path)
        if actual_hash != entry.get("sha256"):
            issues.append(f"SHA-256 mismatch for {rel_path}")

        if file_path.suffix.lower() == ".parquet":
            issues.extend(_verify_parquet_zstd_and_pii(file_path))
        elif file_path.suffix.lower() == ".json":
            issues.extend(_scan_text_for_pii(file_path.read_text(encoding="utf-8"), rel_path))

    if total_bytes > max_bytes:
        issues.append(f"Total snapshot size {total_bytes} bytes exceeds budget {max_bytes} bytes")
    return issues


def _build_parser() -> _BudgetParser:
    repo_root = Path(__file__).resolve().parent.parent
    parser = _BudgetParser(description="Validate snapshot budget, SHA-256 integrity, ZSTD, and POP_T_154 PII rules")
    parser.add_argument("--snapshots-dir", type=Path, default=repo_root / "public" / "snapshots")
    parser.add_argument("--max-bytes", type=int, default=DEFAULT_MAX_BYTES)
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    _configure_stdio()
    try:
        args = _build_parser().parse_args(list(argv) if argv is not None else None)
        issues = validate_snapshots(args.snapshots_dir.resolve(), max_bytes=int(args.max_bytes))
    except (CLIUsageError, json.JSONDecodeError, OSError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return EXIT_ERROR

    if issues:
        for issue in issues:
            print(f"[FAIL] {issue}", file=sys.stderr)
        return EXIT_VIOLATIONS

    print(f"[PASS] Snapshots verified under {args.max_bytes} bytes with valid SHA-256, ZSTD, and zero PII.")
    return EXIT_SUCCESS


if __name__ == "__main__":
    sys.exit(main())
