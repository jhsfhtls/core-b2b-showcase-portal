import {
  SATELLITE_LOCAL_PORTS,
  type PortalDataProvider,
  type QueryResult,
  type SatelliteHealthMap,
  type SatelliteTabId,
} from "@/lib/providers/portalDataProvider";

export function canActivateLiveLocal(hostname?: string): boolean {
  const host =
    hostname ?? (typeof window !== "undefined" ? window.location.hostname : "");
  return host === "127.0.0.1" || host === "localhost";
}

export async function probeLocalSatellites(
  fetchFn: typeof fetch = fetch,
  timeoutMs = 800
): Promise<SatelliteHealthMap> {
  const entries = Object.entries(SATELLITE_LOCAL_PORTS) as Array<[SatelliteTabId, number]>;
  const results = await Promise.all(
    entries.map(async ([tab, port]) => {
      try {
        const res = await fetchFn(`http://127.0.0.1:${port}/api/v1/health`, {
          signal: AbortSignal.timeout(timeoutMs),
        });
        return [tab, res.ok] as const;
      } catch {
        return [tab, false] as const;
      }
    })
  );
  return Object.fromEntries(results) as SatelliteHealthMap;
}

export class LiveLocalFastApiProvider implements PortalDataProvider {
  readonly mode = "live_local" as const;
  private readonly fallback: PortalDataProvider;
  private readonly fetchFn: typeof fetch;
  private readonly timeoutMs: number;

  constructor(
    fallback: PortalDataProvider,
    fetchFn: typeof fetch = fetch,
    timeoutMs = 800
  ) {
    this.fallback = fallback;
    this.fetchFn = fetchFn;
    this.timeoutMs = timeoutMs;
  }

  async checkHealth(): Promise<SatelliteHealthMap> {
    if (!canActivateLiveLocal()) {
      return {
        public_data: false,
        finops: false,
        dbt_dataops: false,
        ops_sla: false,
        semantic_bi: false,
      };
    }
    return probeLocalSatellites(this.fetchFn, this.timeoutMs);
  }

  async querySql(tab: SatelliteTabId, rawSql: string): Promise<QueryResult> {
    const port = SATELLITE_LOCAL_PORTS[tab];
    try {
      const res = await this.fetchFn(`http://127.0.0.1:${port}/api/v1/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql: rawSql }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const payload = (await res.json()) as {
        columns: string[];
        rows: Record<string, unknown>[];
      };
      return {
        columns: payload.columns,
        rows: payload.rows,
        rowCount: payload.rows.length,
        actualMode: "live_local",
      };
    } catch (err) {
      const staticRes = await this.fallback.querySql(tab, rawSql);
      const reason = err instanceof Error ? err.message : "Local FastAPI unavailable";
      return {
        ...staticRes,
        actualMode: "static",
        fallbackReason: `Fallback automático para snapshot estático (${tab} :${port} — ${reason})`,
      };
    }
  }

  async loadJsonArtifact<T = unknown>(
    tab: SatelliteTabId,
    fileName: string
  ): Promise<{ data: T; actualMode: "static" | "live_local"; fallbackReason?: string }> {
    const port = SATELLITE_LOCAL_PORTS[tab];
    try {
      const res = await this.fetchFn(
        `http://127.0.0.1:${port}/api/v1/artifacts/${encodeURIComponent(fileName)}`,
        { signal: AbortSignal.timeout(this.timeoutMs) }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as T;
      return { data, actualMode: "live_local" };
    } catch (err) {
      const staticRes = await this.fallback.loadJsonArtifact<T>(tab, fileName);
      const reason = err instanceof Error ? err.message : "Local FastAPI unavailable";
      return {
        ...staticRes,
        actualMode: "static",
        fallbackReason: `Fallback automático (${tab} :${port} — ${reason})`,
      };
    }
  }
}
