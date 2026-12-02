# Guia de Deploy Estático `$0/mês` — Cloudflare Pages (e Alternativas)

## 1. Pré-requisitos de Segurança e Conformidade (`POP_T_178` & `POP_T_154`)
1. **Aprovação Jurídica HITL (Tier 3):** revise os textos de `/privacidade/`, `/termos/` e `/reembolso/` com o responsável jurídico/DPO.
2. **Injeção Stateless da Identidade Jurídica (fora do Git):**
   Crie um arquivo JSON privado no ambiente de CI/deploy (baseado em `config/legal.example.json` com `is_demo_placeholder: false`, CNPJ real, endereço comercial, SAC e e-mail DPO) e defina:
   ```bash
   export PORTAL_LEGAL_CONFIG_PATH=/caminho/seguro/legal.prod.json
   export PORTAL_DEPLOY_ENV=commercial_prod
   python scripts/verify_prod_legal_ready.py
   ```
   O script aborta com `exit 1` se qualquer placeholder `[DEMO]`, `.invalid` ou `00.000.000` permanecer ativo em `commercial_prod`.
3. **Variáveis opcionais de conversão:**
   - `NEXT_PUBLIC_LEAD_ENDPOINT`: URL do webhook stateless para captura opt-in LGPD.
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: chave pública do widget Cloudflare Turnstile.

## 2. Build Estático Reproduzível
```bash
npm ci
npm run typecheck
npm run build
```
O build executa `scripts/copy_duckdb_assets.mjs` (copiando o runtime local DuckDB-Wasm + extensão Parquet para `public/duckdb/`) e gera a pasta estática `out/`.

## 3. Publicação no Cloudflare Pages (`$0/mês`)
- **Build command:** `npm ci && npm run build`
- **Build output directory:** `out`
- **Headers de segurança (`POP_T_139`):** aplicados automaticamente via `public/_headers`.
- **Observação sobre limite de 25 MiB por arquivo no Cloudflare Pages:** os artefatos `out/duckdb/duckdb-eh.wasm` (~34 MiB) e `out/duckdb/duckdb-mvp.wasm` (~39 MiB) excedem o teto individual de 25 MiB do Cloudflare Pages gratuito. Para publicação comercial completa com DuckDB-Wasm:
  - **Opção A (Cloudflare Pages + R2 `$0/mês`):** sirva `out/` no Pages e hospede `/duckdb/*.wasm` em bucket R2 público no mesmo domínio customizado (ou ajuste `connect-src`/`script-src` apenas para o domínio próprio do R2).
  - **Opção B (Vercel Hobby `$0/mês` ou Hostinger Static):** faça deploy direto de `out/` (já inclui `vercel.json` com CSP idêntica a `public/_headers`), sem teto de 25 MiB por arquivo WASM.
