"""Deterministic build-time snapshot exporter for core-b2b-showcase-portal.

Harvests public catalog metadata from the 5 C.O.R.E. sibling repositories when
available, or falls back to an idempotent deterministic seed generator in CI.
Outputs ZSTD-compressed Parquet files (<= 5 MB total) and a SHA-256 manifest.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import pyarrow as pa
import pyarrow.parquet as pq
import yaml

EXIT_SUCCESS = 0
EXIT_ERROR = 2
SNAPSHOT_BUDGET_BYTES = 5 * 1024 * 1024
DETERMINISTIC_GENERATED_AT_UTC = "2026-12-01T00:00:00Z"

SIBLING_FILES = {
    "public_data": Path("public-data-gateway/catalog/sources_registry.yaml"),
    "finops": Path("finops-capex-revenue-lakehouse/catalog/domains_registry.yaml"),
    "dbt_rules": Path("dbt-dataops-governance-engine/catalog/governance_rules.yaml"),
    "ops_sla": Path("ops-sla-telemetry-lakehouse/catalog/events_and_slas.yaml"),
    "semantic_metrics": Path("semantic-bi-nl2sql-gateway/catalog/metrics.yaml"),
    "semantic_dax": Path("semantic-bi-nl2sql-gateway/catalog/dax_templates.yaml"),
    "semantic_bench": Path("semantic-bi-nl2sql-gateway/benchmarks/nl2sql_benchmark.json"),
}


class CLIUsageError(ValueError):
    """Raised on invalid CLI arguments or missing source paths."""


class _ExportParser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        raise CLIUsageError(message)


@dataclass(frozen=True, slots=True)
class ArtifactMeta:
    name: str
    path: str
    format: str
    rows: int
    bytes: int
    sha256: str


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


def _write_parquet(rows: list[dict[str, Any]], dest: Path) -> ArtifactMeta:
    table = pa.Table.from_pylist(rows)
    pq.write_table(table, dest, compression="zstd", use_dictionary=True)
    return ArtifactMeta(
        name=dest.stem,
        path=dest.name,
        format="parquet_zstd",
        rows=len(rows),
        bytes=dest.stat().st_size,
        sha256=_sha256_file(dest),
    )


def _write_json_artifact(payload: Any, dest: Path, row_count: int) -> ArtifactMeta:
    content = json.dumps(payload, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    dest.write_text(content, encoding="utf-8", newline="\n")
    return ArtifactMeta(
        name=dest.stem,
        path=dest.name,
        format="json",
        rows=row_count,
        bytes=dest.stat().st_size,
        sha256=_sha256_file(dest),
    )


def _load_yaml(path: Path) -> dict[str, Any]:
    return yaml.safe_load(path.read_text(encoding="utf-8")) or {}


def _siblings_available(siblings_root: Path) -> bool:
    return all((siblings_root / rel).is_file() for rel in SIBLING_FILES.values())


def _seed_public_data_rows() -> list[dict[str, Any]]:
    segments = [
        ("01_b2b_empresarial", "Empresarial, Cadastral & Societario B2B"),
        ("02_economico_macrofinanceiro", "Economico, Cambial & Macrofinanceiro"),
        ("05_geografico_logistica", "Geografico, Logistico & Enderecamento"),
        ("06_energia_infraestrutura", "Energia, Saneamento & Infraestrutura"),
        ("09_industria_pim_comex", "Industria, ZFM/Suframa & Comercio Exterior"),
    ]
    rows: list[dict[str, Any]] = []
    for idx in range(114):
        origin = "GOV_BR" if idx < 85 else "PUBLIC_GLOBAL"
        seg_id, seg_name = segments[idx % len(segments)]
        packs = ["P01", "P06"] if idx % 3 == 0 else ["P01", "P09", "P03"]
        rows.append(
            {
                "source_id": f"seed_{origin.lower()}_{idx + 1:03d}",
                "name": f"Fonte Publica {origin} #{idx + 1:03d}",
                "agency": "Orgao Publico BR (Seed)" if origin == "GOV_BR" else "Global Open Data (Seed)",
                "segment_id": seg_id,
                "segment_name": seg_name,
                "protocol": "REST_JSON" if idx % 2 == 0 else "PARQUET_HTTP",
                "source_origin": origin,
                "solution_packs_csv": ",".join(packs),
                "status": "HOMOLOGATED" if idx % 4 != 3 else "CATALOGED",
                "lgpd_tier": "PUBLIC_NON_PII",
                "freshness_sla_hours": 24 if idx % 2 == 0 else 168,
                "rice_score": round(8.5 - (idx % 10) * 0.3, 2),
                "sample_region": "Manaus-AM" if idx % 3 == 0 else "Brasil-Nacional",
            }
        )
    return rows


def _harvest_public_data_rows(siblings_root: Path) -> list[dict[str, Any]]:
    data = _load_yaml(siblings_root / SIBLING_FILES["public_data"])
    regions = ["Manaus-AM", "Sao Paulo-SP", "Curitiba-PR", "Recife-PE", "Brasil-Nacional"]
    rows: list[dict[str, Any]] = []
    for idx, src in enumerate(data.get("sources", [])):
        packs = src.get("solution_packs") or ["P01"]
        rows.append(
            {
                "source_id": str(src["source_id"]),
                "name": str(src["name"]),
                "agency": str(src.get("agency", "")),
                "segment_id": str(src.get("segment_id", "")),
                "segment_name": str(src.get("segment_name", "")),
                "protocol": str(src.get("protocol", "REST_JSON")),
                "source_origin": str(src.get("source_origin", "GOV_BR")),
                "solution_packs_csv": ",".join(str(p) for p in packs),
                "status": str(src.get("status", "CATALOGED")),
                "lgpd_tier": str(src.get("lgpd_tier", "PUBLIC_NON_PII")),
                "freshness_sla_hours": int(src.get("freshness_sla_hours") or 24),
                "rice_score": float(src.get("rice_score") or 5.0),
                "sample_region": regions[idx % len(regions)],
            }
        )
    return rows


def _build_finops_rows(siblings_root: Path | None) -> list[dict[str, Any]]:
    if siblings_root is not None:
        domains = _load_yaml(siblings_root / SIBLING_FILES["finops"]).get("domains", [])
        domain_ids = [str(d["domain_id"]) for d in domains] or ["capex_opex_ledger"]
    else:
        domain_ids = [
            "capex_opex_ledger",
            "receivables_aging",
            "b2b_deal_economics",
            "career_tax_parity",
            "ai_cloud_finops",
            "public_macro_bridge",
        ]

    base_rows = [
        ("DRE", "Receita Liquida Industrial PIM", "2026-10", 485000000, "4850000.0000", "T1", 0),
        ("DRE", "OPEX Cloud & Infraestrutura", "2026-10", -64200000, "-642000.0000", "T2", 1),
        ("DRE", "CAPEX Modernizacao Lakehouse", "2026-10", -31500000, "-315000.0000", "T3", 2),
        ("AGING", "Recebiveis 0-30 dias (Adimplente)", "2026-10", 192400000, "1924000.0000", "T1", 1),
        ("AGING", "Recebiveis 31-90 dias (Cobranca Ativa)", "2026-10", 28750000, "287500.0000", "T2", 1),
        ("AGING", "Recebiveis >180 dias (Risco ECL)", "2026-10", 6125000, "61250.0000", "T3", 1),
        ("AI_WATERFALL", "Baseline Sem Roteamento (T4 100%)", "2026-10", 1840000, "18400.0000", "T4", 4),
        ("AI_WATERFALL", "Roteamento T1/T2 + Cache Semantico", "2026-10", -1196000, "-11960.0000", "T1", 4),
        ("AI_WATERFALL", "Custo Liquido Otimizado + Gain-Sharing", "2026-10", 644000, "6440.0000", "T2", 4),
    ]
    rows: list[dict[str, Any]] = []
    for idx, (category, line_item, period, cents, dec_str, tier, dom_idx) in enumerate(base_rows):
        rows.append(
            {
                "row_id": f"FIN-{idx + 1:03d}",
                "domain_id": domain_ids[dom_idx % len(domain_ids)],
                "category": category,
                "line_item": line_item,
                "fiscal_period": period,
                "monetary_precision": "DECIMAL(18,4)",
                "amount_cents": cents,
                "amount_decimal_str": dec_str,
                "token_tier": tier,
                "gain_sharing_eligible": category == "AI_WATERFALL",
            }
        )
    return rows


def _build_dbt_ast_and_contracts(
    siblings_root: Path | None,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    if siblings_root is not None:
        raw_rules = _load_yaml(siblings_root / SIBLING_FILES["dbt_rules"]).get("rules", [])
    else:
        families = ["PERFORMANCE_FINOPS", "MODELING_MEDALLION", "QUALITY_CONTRACTS", "LGPD_PII_SECURITY"]
        raw_rules = [
            {
                "id": f"RULE_{idx + 1:03d}",
                "name": f"Deterministic SQL AST Governance Rule #{idx + 1:02d}",
                "family": families[idx % 4],
                "severity": "HIGH" if idx % 2 == 0 else "MEDIUM",
                "dialects": ["duckdb", "snowflake"],
                "remediation": "Apply Medallion SQL AST pattern and explicit column contract.",
                "bad_example": "SELECT * FROM raw_table",
                "good_example": "SELECT order_id, total_cents FROM stg_orders",
            }
            for idx in range(25)
        ]

    rule_rows = [
        {
            "rule_id": str(rule["id"]),
            "name": str(rule["name"]),
            "family": str(rule["family"]),
            "severity": str(rule.get("severity", "HIGH")),
            "dialects_csv": ",".join(str(d) for d in rule.get("dialects", ["duckdb"])),
            "remediation": str(rule.get("remediation", ""))[:240],
            "bad_example": str(rule.get("bad_example", "")).strip()[:200],
            "good_example": str(rule.get("good_example", "")).strip()[:200],
        }
        for rule in raw_rules
    ]

    contracts_doc = {
        "schema_version": "1.0.0",
        "odcs_standard": "ODCS v3.1",
        "lineage_nodes": [
            {"id": "bronze_erp_orders", "layer": "bronze", "contract_enforced": False, "sla_hours": 24},
            {"id": "bronze_public_cnae", "layer": "bronze", "contract_enforced": False, "sla_hours": 24},
            {"id": "silver_orders_cleansed", "layer": "silver", "contract_enforced": True, "sla_hours": 12},
            {"id": "silver_entities_enriched", "layer": "silver", "contract_enforced": True, "sla_hours": 12},
            {"id": "gold_fct_revenue_orders", "layer": "gold", "contract_enforced": True, "sla_hours": 6},
            {"id": "gold_dim_customers_lgpd", "layer": "gold", "contract_enforced": True, "sla_hours": 6},
        ],
        "lineage_edges": [
            {"source": "bronze_erp_orders", "target": "silver_orders_cleansed"},
            {"source": "bronze_public_cnae", "target": "silver_entities_enriched"},
            {"source": "silver_orders_cleansed", "target": "gold_fct_revenue_orders"},
            {"source": "silver_entities_enriched", "target": "gold_dim_customers_lgpd"},
        ],
        "sample_odcs_contract": {
            "apiVersion": "v3.1.0",
            "kind": "DataContract",
            "dataset": "gold_fct_revenue_orders",
            "primaryKey": ["order_id"],
            "piiColumnsBlocked": ["cpf_raw", "email", "telefone"],
            "freshnessSlaHours": 6,
        },
    }
    return rule_rows, contracts_doc


def _build_ops_sla_rows(siblings_root: Path | None) -> list[dict[str, Any]]:
    if siblings_root is not None:
        ops = _load_yaml(siblings_root / SIBLING_FILES["ops_sla"])
        policies = ops.get("sla_policies", [])
        windows = ops.get("burn_rate_windows", [])
    else:
        policies = [
            {"policy_id": "P1_EMERGENCY", "domain": "FIELD_SERVICE", "priority": "P1", "calendar": "24x7", "target_hours": 4},
            {"policy_id": "P2_HIGH", "domain": "FIELD_SERVICE", "priority": "P2", "calendar": "BUSINESS_HOURS_MANAUS", "target_hours": 12},
            {"policy_id": "P3_STANDARD", "domain": "FIELD_SERVICE", "priority": "P3", "calendar": "BUSINESS_HOURS_MANAUS", "target_hours": 48},
        ]
        windows = [
            {"severity": "SEV-1", "short_window_hours": 1, "long_window_hours": 6, "burn_rate_threshold": 14.4},
            {"severity": "SEV-2", "short_window_hours": 6, "long_window_hours": 24, "burn_rate_threshold": 6.0},
        ]

    rows: list[dict[str, Any]] = []
    for idx, pol in enumerate(policies):
        win = windows[idx % len(windows)]
        calendar = str(pol.get("calendar", "24x7"))
        rows.append(
            {
                "policy_id": str(pol["policy_id"]),
                "domain": str(pol.get("domain", "FIELD_SERVICE")),
                "priority": str(pol.get("priority", "P2")),
                "calendar_mode": calendar,
                "timezone": "America/Manaus",
                "slo_target_pct": 99.0,
                "target_hours": int(pol.get("target_hours", 24)),
                "severity": str(win["severity"]),
                "short_window_hours": int(win["short_window_hours"]),
                "long_window_hours": int(win["long_window_hours"]),
                "burn_rate_threshold": float(win["burn_rate_threshold"]),
                "observed_burn_rate": round(0.65 + (idx * 0.28), 2),
                "mttr_hours": round(1.8 + (idx * 0.4), 2),
                "mtbf_hours": round(148.0 - (idx * 9.5), 1),
                "cdc_lag_seconds": 12 + (idx * 7),
            }
        )
    return rows


def _build_semantic_rows(siblings_root: Path | None) -> list[dict[str, Any]]:
    if siblings_root is not None:
        metrics_doc = _load_yaml(siblings_root / SIBLING_FILES["semantic_metrics"])
        dax_doc = _load_yaml(siblings_root / SIBLING_FILES["semantic_dax"])
        bench_doc = json.loads((siblings_root / SIBLING_FILES["semantic_bench"]).read_text(encoding="utf-8"))
        metrics = metrics_doc.get("metrics", [])
        dax_list = dax_doc.get("dax_templates", [])
        cases = bench_doc.get("business_cases", [])
    else:
        metrics = [
            {"name": "total_revenue", "label": "Receita Liquida Total", "model": "fct_revenue_orders", "type": "sum", "expression": "SUM(net_revenue_brl)", "certified": True},
            {"name": "sla_compliance_rate", "label": "Taxa de Cumprimento SLA", "model": "fct_ops_sla", "type": "ratio", "expression": "COUNT_OK / COUNT_ALL", "certified": True},
        ]
        dax_list = [
            {"template_id": "BASE_SIMPLE", "pattern": "{measure_label} = {dax_aggregation}"},
            {"template_id": "BASE_RATIO", "pattern": "{measure_label} = DIVIDE([{num}], [{den}], BLANK())"},
        ]
        cases = [
            {"id": "Q01", "question": "Qual a receita liquida total?", "expected_sql": "SELECT SUM(net_revenue_brl) AS total_revenue FROM fct_revenue_orders LIMIT 100"},
            {"id": "Q02", "question": "Qual a taxa de cumprimento de SLA?", "expected_sql": "SELECT policy_id, slo_target_pct FROM ops_sla_burn_rate LIMIT 100"},
        ]

    rows: list[dict[str, Any]] = []
    for idx, metric in enumerate(metrics):
        tmpl = dax_list[idx % len(dax_list)]
        case = cases[idx % len(cases)]
        label = str(metric.get("label", metric["name"]))
        rows.append(
            {
                "metric_name": str(metric["name"]),
                "metric_label": label,
                "model": str(metric.get("model", "fct_revenue_orders")),
                "metric_type": str(metric.get("type", "simple")),
                "sql_expression": str(metric.get("expression", "")),
                "certified": bool(metric.get("certified", True)),
                "dax_template_id": str(tmpl["template_id"]),
                "dax_preview": f"{label} = {str(tmpl.get('pattern', ''))}",
                "sample_nl_question": str(case.get("question", "")),
                "governed_sql_example": str(case.get("expected_sql", "")),
            }
        )
    return rows


def export_snapshots(
    siblings_root: Path,
    output_dir: Path,
    *,
    force_seed: bool = False,
) -> dict[str, Any]:
    """Generate all static Parquet/JSON snapshots and signed manifest.json."""
    output_dir.mkdir(parents=True, exist_ok=True)
    use_siblings = (not force_seed) and _siblings_available(siblings_root)
    source_mode = "siblings" if use_siblings else "deterministic_seed"
    root_arg = siblings_root if use_siblings else None

    public_rows = _harvest_public_data_rows(siblings_root) if use_siblings else _seed_public_data_rows()
    finops_rows = _build_finops_rows(root_arg)
    dbt_rules, dbt_contracts = _build_dbt_ast_and_contracts(root_arg)
    ops_rows = _build_ops_sla_rows(root_arg)
    semantic_rows = _build_semantic_rows(root_arg)

    artifacts = [
        _write_parquet(public_rows, output_dir / "public_data_catalog.parquet"),
        _write_parquet(finops_rows, output_dir / "finops_dre_waterfall.parquet"),
        _write_parquet(dbt_rules, output_dir / "dbt_ast_lineage.parquet"),
        _write_json_artifact(dbt_contracts, output_dir / "dbt_odcs_contracts.json", len(dbt_contracts["lineage_nodes"])),
        _write_parquet(ops_rows, output_dir / "ops_sla_burn_rate.parquet"),
        _write_parquet(semantic_rows, output_dir / "semantic_nl2sql_catalog.parquet"),
    ]
    artifacts_sorted = sorted(artifacts, key=lambda item: item.name)
    total_bytes = sum(item.bytes for item in artifacts_sorted)

    manifest = {
        "schema_version": "1.0.0",
        "generated_at_utc": DETERMINISTIC_GENERATED_AT_UTC,
        "source_mode": source_mode,
        "budget_bytes": SNAPSHOT_BUDGET_BYTES,
        "total_bytes": total_bytes,
        "artifacts": [
            {
                "name": item.name,
                "path": item.path,
                "format": item.format,
                "rows": item.rows,
                "bytes": item.bytes,
                "sha256": item.sha256,
            }
            for item in artifacts_sorted
        ],
    }
    manifest_path = output_dir / "manifest.json"
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    return manifest


def _resolve_default_siblings_root(repo_root: Path) -> Path:
    for candidate in (repo_root.parent, repo_root.parent.parent):
        if (candidate / SIBLING_FILES["public_data"]).is_file():
            return candidate
    return repo_root.parent


def _build_parser() -> _ExportParser:
    repo_root = Path(__file__).resolve().parent.parent
    parser = _ExportParser(description="Export deterministic public snapshots for core-b2b-showcase-portal")
    parser.add_argument("--siblings-root", type=Path, default=_resolve_default_siblings_root(repo_root))
    parser.add_argument("--output-dir", type=Path, default=repo_root / "public" / "snapshots")
    parser.add_argument("--force-seed", action="store_true")
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    _configure_stdio()
    try:
        args = _build_parser().parse_args(list(argv) if argv is not None else None)
        manifest = export_snapshots(
            args.siblings_root.resolve(),
            args.output_dir.resolve(),
            force_seed=bool(args.force_seed),
        )
    except (CLIUsageError, OSError, KeyError, yaml.YAMLError) as exc:
        print(f"[ERROR] Snapshot export failed: {exc}", file=sys.stderr)
        return EXIT_ERROR

    print(
        f"[OK] Exported {len(manifest['artifacts'])} artifacts "
        f"({manifest['total_bytes']} bytes, mode={manifest['source_mode']})."
    )
    return EXIT_SUCCESS


if __name__ == "__main__":
    sys.exit(main())
