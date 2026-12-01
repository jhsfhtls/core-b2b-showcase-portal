# ADR-002: DuckDB-Wasm Web Worker Isolation & Query Watchdog

- **Status:** Accepted
- **Date:** 2026-12-01
- **Context:** Running analytical SQL inside the browser can freeze the main UI thread or exhaust tab memory if unbounded queries, DDL/DML statements, or remote extensions are executed (`POP_T_139`).

## Decision
1. **Dedicated Worker (`duckdb.worker.ts`):** All `@duckdb/duckdb-wasm` initialization and query execution run off the main thread.
2. **Read-Only AST/Prefix Guard (`sqlReadOnlyGuard.ts`):** Only single-statement `SELECT` or `WITH` queries are accepted; `INSTALL`, `LOAD`, `COPY`, `ATTACH`, `PRAGMA`, and DDL/DML keywords are rejected before reaching the worker.
3. **Forced `LIMIT 500` & Memory Cap:** Any query without an explicit `LIMIT <= 500` is wrapped or capped at 500 rows.
4. **3000ms Watchdog:** Main-thread `workerWatchdog.ts` cancels execution at `3000ms`, invokes `worker.terminate()`, and respawns a clean worker instance.
5. **Integrity Check:** Every snapshot buffer is verified via `SubtleCrypto` `SHA-256` against `manifest.json` prior to registration.

## Consequences
- UI responsiveness and keyboard accessibility remain unaffected during heavy analytical queries.
- Strict CSP requires only `'wasm-unsafe-eval'` without broad `'unsafe-eval'`.
