"""Tests for scripts/verify_prod_legal_ready.py."""

from __future__ import annotations

import json
from pathlib import Path

from scripts.verify_prod_legal_ready import EXIT_SUCCESS, EXIT_VIOLATIONS, main


def test_demo_mode_allows_stateless_example_config() -> None:
    repo_root = Path(__file__).resolve().parents[2]
    example = repo_root / "config" / "legal.example.json"
    assert main(["--config", str(example), "--deploy-env", "demo"]) == EXIT_SUCCESS


def test_commercial_prod_blocks_demo_placeholders() -> None:
    repo_root = Path(__file__).resolve().parents[2]
    example = repo_root / "config" / "legal.example.json"
    assert main(["--config", str(example), "--deploy-env", "commercial_prod"]) == EXIT_VIOLATIONS


def test_commercial_prod_allows_valid_injected_config(tmp_path: Path) -> None:
    valid_cfg = tmp_path / "legal.prod.json"
    valid_cfg.write_text(
        json.dumps(
            {
                "schema_version": "1.0.0",
                "is_demo_placeholder": False,
                "legal_name": "Empresa Exemplo Validada S.A.",
                "trade_name": "Portal Exemplo",
                "cnpj": "12.345.678/0001-99",
                "physical_address": "Av. Paulista, 1000 - Sao Paulo/SP",
                "sac_email": "sac@exemplo-validado.com.br",
                "dpo_email": "privacidade@exemplo-validado.com.br",
                "policy_version": "1.0.0",
            }
        ),
        encoding="utf-8",
    )
    assert main(["--config", str(valid_cfg), "--deploy-env", "commercial_prod"]) == EXIT_SUCCESS
