import type { SnapshotManifest } from "@/lib/providers/portalDataProvider";
import { validateAndNormalizeSql } from "@/lib/security/sqlReadOnlyGuard";
import { WorkerWatchdog } from "@/lib/workers/workerWatchdog";

export const LOCAL_DUCKDB_BUNDLES = {
  mvp: {
    mainModule: "/duckdb/duckdb-mvp.wasm",
    mainWorker: "/duckdb/duckdb-browser-mvp.worker.js",
  },
  eh: {
    mainModule: "/duckdb/duckdb-eh.wasm",
    mainWorker: "/duckdb/duckdb-browser-eh.worker.js",
  },
};

export async function verifySha256Hex(buffer: ArrayBuffer, expectedHex: string): Promise<boolean> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const actualHex = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return actualHex === expectedHex.toLowerCase();
}

export interface DuckDbQueryOutput {
  columns: string[];
  rows: Record<string, unknown>[];
}

interface DuckDbConnection {
  query: (sql: string) => Promise<{
    schema: { fields: Array<{ name: string }> };
    toArray: () => Array<{ toJSON: () => Record<string, unknown> }>;
  }>;
  close: () => Promise<void>;
}

interface DuckDbInstance {
  terminate: () => Promise<void>;
  connect: () => Promise<DuckDbConnection>;
  registerFileBuffer: (name: string, buffer: Uint8Array) => Promise<void>;
}

export class DuckDbWorkerEngine {
  private readonly watchdog: WorkerWatchdog;
  private worker: Worker | null = null;
  private db: DuckDbInstance | null = null;
  private initPromise: Promise<void> | null = null;
  private manifestCache: SnapshotManifest | null = null;

  constructor(timeoutMs = 3000) {
    this.watchdog = new WorkerWatchdog(timeoutMs);
  }

  terminateAndReset(): void {
    try {
      this.worker?.terminate();
    } catch {
      // Ignore termination errors on already closed workers
    }
    this.worker = null;
    this.db = null;
    this.initPromise = null;
  }

  async loadManifest(): Promise<SnapshotManifest> {
    if (this.manifestCache) return this.manifestCache;
    const res = await fetch("/snapshots/manifest.json");
    if (!res.ok) {
      throw new Error(`Failed to fetch snapshot manifest: HTTP ${res.status}`);
    }
    this.manifestCache = (await res.json()) as SnapshotManifest;
    return this.manifestCache;
  }

  private async ensureInitialized(): Promise<void> {
    if (this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const duckdb = await import("@duckdb/duckdb-wasm");
      const bundle = await duckdb.selectBundle(LOCAL_DUCKDB_BUNDLES);
      if (!bundle.mainWorker) {
        throw new Error("DuckDB-Wasm local worker bundle not resolved.");
      }

      const worker = new Worker(bundle.mainWorker);
      this.worker = worker;
      const logger = new duckdb.VoidLogger();
      const db = new duckdb.AsyncDuckDB(logger, worker);
      await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
      const dbInstance = db as unknown as DuckDbInstance;
      this.db = dbInstance;

      const manifest = await this.loadManifest();
      const conn = await dbInstance.connect();
      try {
        const extRepo = `${window.location.origin}/duckdb/extensions`;
        await conn.query(`SET custom_extension_repository='${extRepo}'`).catch(() => undefined);
        await conn.query("SET memory_limit='256MB'").catch(() => undefined);
        for (const artifact of manifest.artifacts) {
          if (artifact.format !== "parquet_zstd") continue;
          const res = await fetch(`/snapshots/${artifact.path}`);
          if (!res.ok) {
            throw new Error(`Failed to fetch snapshot ${artifact.path}: HTTP ${res.status}`);
          }
          const buf = await res.arrayBuffer();
          const valid = await verifySha256Hex(buf, artifact.sha256);
          if (!valid) {
            throw new Error(`SHA-256 verification failed for snapshot ${artifact.path}`);
          }
          await dbInstance.registerFileBuffer(artifact.path, new Uint8Array(buf));
          await conn.query(
            `CREATE OR REPLACE VIEW "${artifact.name}" AS SELECT * FROM read_parquet('${artifact.path}')`
          );
        }
      } finally {
        await conn.close();
      }
    })();

    try {
      await this.initPromise;
    } catch (err) {
      this.terminateAndReset();
      throw err;
    }
  }

  async query(rawSql: string): Promise<DuckDbQueryOutput> {
    const guarded = validateAndNormalizeSql(rawSql);
    if (!guarded.ok) {
      throw new Error(guarded.reason);
    }

    await this.ensureInitialized();
    const db = this.db;
    if (!db) {
      throw new Error("DuckDB-Wasm worker failed to initialize.");
    }

    return this.watchdog.run(
      async () => {
        const conn = await db.connect();
        try {
          const table = await conn.query(guarded.sql);
          const columns = table.schema.fields.map((f) => f.name);
          const rows = table.toArray().map((row) => row.toJSON());
          return { columns, rows };
        } finally {
          await conn.close();
        }
      },
      { terminate: () => this.terminateAndReset() }
    );
  }
}
