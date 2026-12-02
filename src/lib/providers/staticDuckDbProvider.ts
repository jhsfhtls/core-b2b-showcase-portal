import type {
  PortalDataProvider,
  QueryResult,
  SatelliteHealthMap,
  SatelliteTabId,
} from "@/lib/providers/portalDataProvider";
import { DuckDbWorkerEngine, verifySha256Hex } from "@/lib/workers/duckdb.worker";

export class StaticDuckDbWasmProvider implements PortalDataProvider {
  readonly mode = "static" as const;
  private readonly engine: DuckDbWorkerEngine;

  constructor(engine = new DuckDbWorkerEngine()) {
    this.engine = engine;
  }

  async querySql(_tab: SatelliteTabId, rawSql: string): Promise<QueryResult> {
    const out = await this.engine.query(rawSql);
    return {
      columns: out.columns,
      rows: out.rows,
      rowCount: out.rows.length,
      actualMode: "static",
    };
  }

  async loadJsonArtifact<T = unknown>(
    _tab: SatelliteTabId,
    fileName: string
  ): Promise<{ data: T; actualMode: "static" }> {
    const manifest = await this.engine.loadManifest();
    const entry = manifest.artifacts.find((item) => item.path === fileName);
    const res = await fetch(`/snapshots/${fileName}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch JSON snapshot ${fileName}: HTTP ${res.status}`);
    }
    const buf = await res.arrayBuffer();
    if (entry) {
      const ok = await verifySha256Hex(buf, entry.sha256);
      if (!ok) {
        throw new Error(`SHA-256 verification failed for JSON snapshot ${fileName}`);
      }
    }
    const text = new TextDecoder().decode(buf);
    return { data: JSON.parse(text) as T, actualMode: "static" };
  }

  async checkHealth(): Promise<SatelliteHealthMap> {
    return {
      public_data: true,
      finops: true,
      dbt_dataops: true,
      ops_sla: true,
      semantic_bi: true,
    };
  }
}
