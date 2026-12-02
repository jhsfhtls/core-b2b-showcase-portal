import fs from "node:fs";
import path from "node:path";

const DUCKDB_DIST = path.resolve(process.cwd(), "node_modules", "@duckdb", "duckdb-wasm", "dist");
const TARGET_DIR = path.resolve(process.cwd(), "public", "duckdb");

const ASSETS = [
  "duckdb-mvp.wasm",
  "duckdb-browser-mvp.worker.js",
  "duckdb-eh.wasm",
  "duckdb-browser-eh.worker.js",
];

if (!fs.existsSync(DUCKDB_DIST)) {
  console.warn("[copy_duckdb_assets] @duckdb/duckdb-wasm dist not found yet; skipping.");
  process.exit(0);
}

fs.mkdirSync(TARGET_DIR, { recursive: true });
for (const asset of ASSETS) {
  const src = path.join(DUCKDB_DIST, asset);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required DuckDB-Wasm asset: ${src}`);
  }
  fs.copyFileSync(src, path.join(TARGET_DIR, asset));
}
console.log(`[copy_duckdb_assets] Copied ${ASSETS.length} local DuckDB-Wasm assets to public/duckdb/.`);
