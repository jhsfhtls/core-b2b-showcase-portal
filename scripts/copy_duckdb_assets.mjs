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

const EXTENSIONS = [
  "v1.1.1/wasm_eh/parquet.duckdb_extension.wasm",
  "v1.1.1/wasm_mvp/parquet.duckdb_extension.wasm",
];

async function ensureLocalAssets() {
  if (!fs.existsSync(DUCKDB_DIST)) {
    console.warn("[copy_duckdb_assets] @duckdb/duckdb-wasm dist not found yet; skipping.");
    return;
  }

  fs.mkdirSync(TARGET_DIR, { recursive: true });
  for (const asset of ASSETS) {
    const src = path.join(DUCKDB_DIST, asset);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing required DuckDB-Wasm asset: ${src}`);
    }
    fs.copyFileSync(src, path.join(TARGET_DIR, asset));
  }

  for (const relExt of EXTENSIONS) {
    const dest = path.join(TARGET_DIR, "extensions", relExt);
    if (fs.existsSync(dest)) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const url = `https://extensions.duckdb.org/${relExt}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to cache DuckDB extension ${url}: HTTP ${res.status}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
  }
  console.log(`[copy_duckdb_assets] Ready (${ASSETS.length} core + ${EXTENSIONS.length} extensions in public/duckdb/).`);
}

await ensureLocalAssets();
