# core-b2b-showcase-portal

> **B2B Analytics Showcase Portal & Offline-First PWA:** Dual Analytical Sandbox (`$0/month` Static Edge + DuckDB-Wasm Web Worker vs. Local FastAPI Engine `127.0.0.1`) with strict LGPD consent isolation and WCAG 2.2 AA accessibility (`Next.js`, `TypeScript`, `DuckDB-Wasm`, `Python`).

---

## 1. Architecture & Dual Sandbox Flow

```mermaid
flowchart LR
    EXP["Synthetic Snapshot Exporter (seed=42, Python/PyArrow)"] --> GATE["Budget & Legal Readiness Gates"]
    GATE --> EDGE["Static Export (out/) — Cloudflare Pages / Vercel"]
    EDGE --> WKR["Isolated DuckDB-Wasm Web Worker (SELECT/WITH, LIMIT 500, SHA-256, 3000ms Guard)"]
    LOCAL["Optional Local FastAPI Engine (127.0.0.1)"] -. "Live Mode" .-> EDGE
```

### Core Architectural Principles

- **Stateless Public Repository:** No private legal entity names, real tax IDs, leads, or secrets are stored in this repository. Production deployments inject external legal configuration at runtime via `PORTAL_LEGAL_CONFIG_PATH` and `PORTAL_DEPLOY_ENV=commercial_prod`.
- **Zero Pre-Consent Leakage:** `Inter` and `JetBrains Mono` fonts are self-hosted in `public/fonts/`, analytics defaults to Google Consent Mode v2 *deny-by-default* with a symmetric consent banner, and zero third-party network requests execute at runtime prior to consent.
- **Isolated Web Worker Execution:** Client-side DuckDB-Wasm runs strictly inside a dedicated Web Worker with read-only `SELECT`/`WITH` enforcement, automatic `LIMIT 500` caps, `SHA-256` snapshot verification, and a `3000ms` execution watchdog.

---

## 2. Local Quickstart & Verification

```bash
# 1. Validate synthetic snapshot budget and legal readiness gates (demo mode)
python scripts/check_snapshot_budget.py --snapshots-dir public/snapshots
python scripts/verify_prod_legal_ready.py

# 2. Install Node dependencies and bundle local DuckDB-Wasm assets
npm ci

# 3. Typecheck, static export build (out/), unit tests, and Playwright E2E/WCAG checks
npm run typecheck
npm run build
npm run test:unit
npm run test:e2e
```

---

## 3. Repository Map

| Path | Purpose |
| :--- | :--- |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | System architecture diagram and dual-sandbox security model |
| [`docs/DEPLOY_CLOUDFLARE_PAGES.md`](docs/DEPLOY_CLOUDFLARE_PAGES.md) | Zero-cost static edge deployment guide (Cloudflare Pages / Vercel) |
| [`docs/ASSET_LICENSES.md`](docs/ASSET_LICENSES.md) | Third-party font and visual asset license inventory |
| [`scripts/`](scripts/) | Deterministic synthetic snapshot exporter, budget validator, and legal-readiness gate |
| [`src/`](src/) & [`public/`](public/) | Next.js App Router application, DuckDB-Wasm Web Worker, PWA manifest, and self-hosted fonts |
| [`tests/`](tests/) | Python gate tests, Vitest unit suite, and Playwright E2E + `axe-core` WCAG 2.2 AA accessibility suite |
