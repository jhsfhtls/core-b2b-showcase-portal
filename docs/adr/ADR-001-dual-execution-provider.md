# ADR-001: Dual Execution Provider (`StaticDuckDbWasmProvider` vs. `LiveLocalFastApiProvider`)

- **Status:** Accepted
- **Date:** 2026-12-01
- **Context:** Public B2B showcase traffic must run at `$0/month` on Cloudflare Pages static hosting without exposing live backend servers or SQL execution endpoints to public DDoS/SQLi risk (`POP_T_139`). During live consultant discovery calls, however, the portal must optionally connect to the five local FastAPI sibling engines (`127.0.0.1:8001..8005`).

## Decision
Define a single `PortalDataProvider` abstraction with two interchangeable adapters:
1. **`StaticDuckDbWasmProvider` (Default, `EXECUTION_MODE=static`):** Lazy-loads `@duckdb/duckdb-wasm` inside an isolated Web Worker, verifies `SHA-256` against `public/snapshots/manifest.json`, and queries `ZSTD` Parquet snapshots (`<= 5 MB` total) via HTTP Range Requests.
2. **`LiveLocalFastApiProvider` (Opt-in, `EXECUTION_MODE=live_local`):** Activated only on `localhost`/`127.0.0.1` or explicit consultant toggle. Probes `http://127.0.0.1:{8001..8005}/api/v1/health` with `AbortSignal.timeout(800)` and falls back per tab to the static snapshot if a local service is offline.

## Consequences
- Zero 24/7 server hosting cost and zero public SQLi attack surface.
- UI renders an immutable CDC truthfulness badge (`[MODO SNAPSHOT SINTÉTICO PÚBLICO]` vs. `[MODO LIVE ENGINE LOCAL — 127.0.0.1]`) per CDC Arts. 30 and 37.
