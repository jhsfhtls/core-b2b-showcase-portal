# Arquitetura — `core-b2b-showcase-portal` (`SPEC v1.0`)

## Visão Geral
O `core-b2b-showcase-portal` é um portal institucional B2B *stateless* (Next.js 15 `output: 'export'`, React 19, TypeScript `strict`, Tailwind CSS) projetado para operar em borda estática a custo zero (`$0/mês`), oferecendo vitrine comercial componível (`P01..P10`), simulador decimal de Custo de Inação/Payback e Sandbox Analítico Dual.

```mermaid
flowchart TD
    SATS["5 Satelites C.O.R.E. ou Seed Deterministico CI"] -->|"export_public_snapshots.py"| SNAP["Parquet ZSTD <= 5 MB + manifest.json SHA-256"]
    LCFG["Identidade Juridica Stateless (PORTAL_LEGAL_CONFIG_PATH ou legal.example.json)"] --> BLD["Next.js 15 Static Export + Fontes WOFF2 Locais"]
    SNAP --> BLD
    BLD --> EDGE["Static Edge ($0/mes): Cloudflare Pages / Vercel Hobby / Hostinger"]
    EDGE --> UI["GTM P01..P10 + Simulador Centavos + Rotas Legais POP_T_178"]
    UI --> PROV["PortalDataProvider + Selo CDC"]
    PROV -->|"static (padrao)"| WORK["Web Worker DuckDB-Wasm: SHA-256 + LIMIT 500 + Watchdog 3000ms"]
    PROV -->|"live_local (opt-in 127.0.0.1)"| LOCAL["Motores FastAPI Locais 8001..8005 (timeout 800ms)"]
    UI --> PWA["Showcase Field Service POP_T_122: Service Worker + IndexedDB + Canvas GPS"]
```

## Decisões Registradas (ADRs)
- [ADR-001](adr/ADR-001-dual-execution-provider.md): `PortalDataProvider` Dual (`StaticDuckDbWasmProvider` vs. `LiveLocalFastApiProvider`).
- [ADR-002](adr/ADR-002-duckdb-wasm-worker-isolation.md): Isolamento de Web Worker, `sqlReadOnlyGuard` (`SELECT`/`WITH` + `LIMIT 500`) e `WorkerWatchdog` (`3000ms`).
- [ADR-003](adr/ADR-003-stateless-legal-injection-pop-t-178.md): Injeção *stateless* de identidade jurídica (`POP_T_154` / `POP_T_178`).
- [ADR-004](adr/ADR-004-wcag-22-aa-design-tokens.md): Tokens WCAG 2.2 AA e fontes self-hosted zero-IP-leak.
- [ADR-005](adr/ADR-005-pwa-offline-first-field-showcase.md): Showcase PWA Field Service Offline-First (`POP_T_122`).
