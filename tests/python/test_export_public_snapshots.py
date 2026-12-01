"""Tests for scripts/export_public_snapshots.py."""

from __future__ import annotations

import json
from pathlib import Path

import pyarrow.parquet as pq

from scripts.export_public_snapshots import export_snapshots


def test_force_seed_produces_all_six_artifacts_deterministically(tmp_path: Path) -> None:
    out_a = tmp_path / "run_a"
    out_b = tmp_path / "run_b"

    manifest_a = export_snapshots(tmp_path, out_a, force_seed=True)
    manifest_b = export_snapshots(tmp_path, out_b, force_seed=True)

    assert manifest_a["source_mode"] == "deterministic_seed"
    assert len(manifest_a["artifacts"]) == 6
    assert (out_a / "manifest.json").is_file()
    assert manifest_a["artifacts"] == manifest_b["artifacts"]

    pub_table = pq.read_table(out_a / "public_data_catalog.parquet")
    origins = pub_table["source_origin"].to_pylist()
    assert len(origins) == 114
    assert origins.count("GOV_BR") == 85
    assert origins.count("PUBLIC_GLOBAL") == 29

    ast_table = pq.read_table(out_a / "dbt_ast_lineage.parquet")
    assert ast_table.num_rows == 25

    contracts = json.loads((out_a / "dbt_odcs_contracts.json").read_text(encoding="utf-8"))
    assert contracts["odcs_standard"] == "ODCS v3.1"


def test_sibling_harvest_matches_local_ecosystem_when_present(tmp_path: Path) -> None:
    repo_root = Path(__file__).resolve().parents[2]
    siblings_root = next(
        (c for c in (repo_root.parent, repo_root.parent.parent) if (c / "public-data-gateway/catalog/sources_registry.yaml").is_file()),
        None,
    )
    if siblings_root is None:
        return

    out_dir = tmp_path / "siblings_out"
    manifest = export_snapshots(siblings_root, out_dir, force_seed=False)
    assert manifest["source_mode"] == "siblings"
    assert len(manifest["artifacts"]) == 6

    pub_table = pq.read_table(out_dir / "public_data_catalog.parquet")
    origins = pub_table["source_origin"].to_pylist()
    assert len(origins) == 114
    assert origins.count("GOV_BR") == 85
    assert origins.count("PUBLIC_GLOBAL") == 29

    ast_table = pq.read_table(out_dir / "dbt_ast_lineage.parquet")
    assert ast_table.num_rows == 25
