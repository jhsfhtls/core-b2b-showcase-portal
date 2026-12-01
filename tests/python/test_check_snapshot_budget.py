"""Tests for scripts/check_snapshot_budget.py."""

from __future__ import annotations

import shutil
from pathlib import Path

from scripts.check_snapshot_budget import EXIT_SUCCESS, EXIT_VIOLATIONS, main, validate_snapshots
from scripts.export_public_snapshots import export_snapshots


def test_generated_snapshots_pass_budget_and_integrity(tmp_path: Path) -> None:
    out_dir = tmp_path / "snaps"
    export_snapshots(tmp_path, out_dir, force_seed=True)

    assert validate_snapshots(out_dir) == []
    assert main(["--snapshots-dir", str(out_dir)]) == EXIT_SUCCESS


def test_detects_sha256_tampering(tmp_path: Path) -> None:
    out_dir = tmp_path / "snaps"
    export_snapshots(tmp_path, out_dir, force_seed=True)

    target = out_dir / "dbt_odcs_contracts.json"
    target.write_text(target.read_text(encoding="utf-8") + " ", encoding="utf-8")

    issues = validate_snapshots(out_dir)
    assert any("Size mismatch" in msg or "SHA-256 mismatch" in msg for msg in issues)
    assert main(["--snapshots-dir", str(out_dir)]) == EXIT_VIOLATIONS


def test_detects_exceeded_budget_and_pii_email(tmp_path: Path) -> None:
    out_dir = tmp_path / "snaps"
    export_snapshots(tmp_path, out_dir, force_seed=True)

    assert main(["--snapshots-dir", str(out_dir), "--max-bytes", "100"]) == EXIT_VIOLATIONS

    # Inject a non-.invalid email into JSON artifact and re-sign manifest to isolate PII scan
    pii_dir = tmp_path / "pii_snaps"
    shutil.copytree(out_dir, pii_dir)
    json_path = pii_dir / "dbt_odcs_contracts.json"
    json_path.write_text('{"leaked": "real.person@company.com.br"}\n', encoding="utf-8")
    issues = validate_snapshots(pii_dir)
    assert any("PII email detected" in msg for msg in issues)
