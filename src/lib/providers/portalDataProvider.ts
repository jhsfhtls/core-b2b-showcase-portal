export type ExecutionMode = "static" | "live_local";

export type SatelliteTabId =
  | "public_data"
  | "finops"
  | "dbt_dataops"
  | "ops_sla"
  | "semantic_bi";

export const SATELLITE_LOCAL_PORTS: Record<SatelliteTabId, number> = {
  public_data: 8001,
  finops: 8002,
  dbt_dataops: 8003,
  ops_sla: 8004,
  semantic_bi: 8005,
};

export interface SnapshotArtifactEntry {
  name: string;
  path: string;
  format: "parquet_zstd" | "json";
  rows: number;
  bytes: number;
  sha256: string;
}

export interface SnapshotManifest {
  schema_version: string;
  generated_at_utc: string;
  source_mode: string;
  budget_bytes: number;
  total_bytes: number;
  artifacts: SnapshotArtifactEntry[];
}

export interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  actualMode: ExecutionMode;
  fallbackReason?: string;
}

export type SatelliteHealthMap = Record<SatelliteTabId, boolean>;

export interface PortalDataProvider {
  readonly mode: ExecutionMode;
  querySql(tab: SatelliteTabId, rawSql: string): Promise<QueryResult>;
  loadJsonArtifact<T = unknown>(tab: SatelliteTabId, fileName: string): Promise<{ data: T; actualMode: ExecutionMode; fallbackReason?: string }>;
  checkHealth(): Promise<SatelliteHealthMap>;
}
