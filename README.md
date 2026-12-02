# core-b2b-showcase-portal

Portal Web Institucional B2B Open-Core, Sandbox Analítico Dual (`$0/mês` via Static Edge + DuckDB-Wasm Worker vs. Live Local Engine `127.0.0.1`), Showcase PWA Offline-First (`POP_T_122`) e Blindagem `POP_T_178` (17/17 LGPD, WCAG 2.2 AA, LBI Art. 63 & CDC).

## Arquitetura & Documentação
- [Arquitetura & Diagrama Mermaid](docs/ARCHITECTURE.md)
- [Guia de Deploy `$0/mês` (Cloudflare Pages / Vercel / Hostinger)](docs/DEPLOY_CLOUDFLARE_PAGES.md)
- [Inventário de Licenças de Ativos (Lei 9.610/1998)](docs/ASSET_LICENSES.md)

## Quickstart Local
```bash
# 1. Validar snapshots & gate legal (em modo demo)
python scripts/check_snapshot_budget.py
python scripts/verify_prod_legal_ready.py

# 2. Instalar dependências Node e copiar ativos locais DuckDB-Wasm
npm ci

# 3. Typecheck, build estático (out/) e suítes de testes
npm run typecheck
npm run build
npm run test:unit
npm run test:e2e
```

## Princípios Inegociáveis
- **100% Stateless (`POP_T_154`):** nenhuma razão social privada, CNPJ real, lead ou segredo é armazenado neste repositório; em produção comercial, injete `PORTAL_LEGAL_CONFIG_PATH` + `PORTAL_DEPLOY_ENV=commercial_prod`.
- **Zero Vazamento Pré-Consentimento (`POP_T_178`):** fontes `Inter` e `JetBrains Mono` auto-hospedadas em `public/fonts/`, Google Consent Mode v2 *deny-by-default*, Banner ANPD simétrico e zero requisições de terceiros em runtime.
- **Worker Isolado (`POP_T_139`):** DuckDB-Wasm confinado em Web Worker com guard `SELECT`/`WITH`, `LIMIT 500`, verificação `SHA-256` e *watchdog* de `3000ms`.
