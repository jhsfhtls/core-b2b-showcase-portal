"""Gate blocking commercial production deploys when demo legal placeholders remain active."""

from __future__ import annotations

import argparse
import json
import os
import sys
from collections.abc import Sequence
from pathlib import Path
from typing import Any

EXIT_SUCCESS = 0
EXIT_VIOLATIONS = 1
EXIT_ERROR = 2

REQUIRED_FIELDS: tuple[str, ...] = (
    "legal_name",
    "trade_name",
    "cnpj",
    "physical_address",
    "sac_email",
    "dpo_email",
    "policy_version",
)
PLACEHOLDER_MARKERS: tuple[str, ...] = (".invalid", "[DEMO]", "00.000.000")


class CLIUsageError(ValueError):
    """Raised on invalid CLI arguments or missing configuration file."""


class _LegalParser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        raise CLIUsageError(message)


def _configure_stdio() -> None:
    for stream in (sys.stdout, sys.stderr):
        reconfigure = getattr(stream, "reconfigure", None)
        if callable(reconfigure):
            reconfigure(encoding="utf-8", errors="replace")


def verify_legal_config(config_path: Path, deploy_env: str) -> list[str]:
    """Validate legal identity config and enforce non-placeholder values in commercial_prod."""
    if not config_path.is_file():
        raise CLIUsageError(f"Legal config file not found: {config_path}")

    data: dict[str, Any] = json.loads(config_path.read_text(encoding="utf-8"))
    issues: list[str] = []

    for key in REQUIRED_FIELDS:
        val = data.get(key)
        if not isinstance(val, str) or not val.strip():
            issues.append(f"Missing or empty required legal field: '{key}'")

    if deploy_env == "commercial_prod":
        if data.get("is_demo_placeholder") is True:
            issues.append("commercial_prod blocked: 'is_demo_placeholder' is true")
        for key in REQUIRED_FIELDS:
            val = str(data.get(key, ""))
            for marker in PLACEHOLDER_MARKERS:
                if marker in val:
                    issues.append(f"commercial_prod blocked: '{key}' contains placeholder marker '{marker}'")
    return issues


def _resolve_default_config(repo_root: Path) -> Path:
    env_path = os.environ.get("PORTAL_LEGAL_CONFIG_PATH", "").strip()
    if env_path:
        return Path(env_path)
    return repo_root / "config" / "legal.example.json"


def _build_parser(repo_root: Path) -> _LegalParser:
    parser = _LegalParser(description="Verify legal identity readiness for demo vs. commercial_prod deploys")
    parser.add_argument("--config", type=Path, default=_resolve_default_config(repo_root))
    parser.add_argument("--deploy-env", default=os.environ.get("PORTAL_DEPLOY_ENV", "demo"))
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    _configure_stdio()
    repo_root = Path(__file__).resolve().parent.parent
    try:
        args = _build_parser(repo_root).parse_args(list(argv) if argv is not None else None)
        issues = verify_legal_config(args.config.resolve(), str(args.deploy_env).strip())
    except (CLIUsageError, json.JSONDecodeError, OSError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return EXIT_ERROR

    if issues:
        for issue in issues:
            print(f"[FAIL] {issue}", file=sys.stderr)
        return EXIT_VIOLATIONS

    print(f"[PASS] Legal config ready for deploy_env='{args.deploy_env}' ({args.config.name}).")
    return EXIT_SUCCESS


if __name__ == "__main__":
    sys.exit(main())
