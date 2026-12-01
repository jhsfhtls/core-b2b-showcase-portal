# core-b2b-showcase-portal

Portal Web Institucional B2B Open-Core, Sandbox Analitico Dual (`$0/mes` via Cloudflare Pages Static Edge + DuckDB-Wasm Worker vs. Live Local Engine `127.0.0.1`), Showcase PWA Offline-First (`POP_T_122`) e Blindagem `POP_T_178` (17/17 LGPD, WCAG 2.2 AA, LBI Art. 63 & CDC).

## Principios de Arquitetura
- **100% Stateless (`POP_T_154`):** nenhuma razao social privada, CNPJ real, lead ou segredo e armazenado neste repositorio. Em producao comercial, a identidade juridica e injetada em build-time via `PORTAL_LEGAL_CONFIG_PATH`; caso contrario, o portal opera sob `config/legal.example.json` com tarja `[AMBIENTE DE DEMONSTRACAO TECNICA]`.
- **Dual Execution Provider (`PortalDataProvider`):** modo padrao estatico (`$0/mes` no Cloudflare Pages) executando queries SQL read-only via `@duckdb/duckdb-wasm` em Web Worker isolado sobre snapshots Parquet `ZSTD` (`<= 5 MB`) verificados por `SHA-256`; modo opt-in `live_local` sondando `127.0.0.1:8001..8005` para Discovery Calls.
- **Compliance & A11y (`POP_T_178`):** fontes `Inter` e `JetBrains Mono` self-hosted (zero leak de IP), Google Consent Mode v2 *deny-by-default*, banner ANPD simetrico, rotas `/privacidade`, `/termos` e `/reembolso`, e gate automatizado via `audit_web_compliance.py` + `@axe-core/playwright`.
