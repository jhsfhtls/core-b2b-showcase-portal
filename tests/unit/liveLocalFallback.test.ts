import crypto from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import {
  LiveLocalFastApiProvider,
  canActivateLiveLocal,
} from "@/lib/providers/liveLocalFastApiProvider";
import type { PortalDataProvider } from "@/lib/providers/portalDataProvider";
import { verifySha256Hex } from "@/lib/workers/duckdb.worker";

function createMockStaticFallback(): PortalDataProvider {
  return {
    mode: "static",
    querySql: vi.fn(async () => ({
      columns: ["source_id"],
      rows: [{ source_id: "fallback_row" }],
      rowCount: 1,
      actualMode: "static" as const,
    })) as PortalDataProvider["querySql"],
    loadJsonArtifact: vi.fn(async <T = unknown>() => ({
      data: { ok: true } as unknown as T,
      actualMode: "static" as const,
    })) as PortalDataProvider["loadJsonArtifact"],
    checkHealth: vi.fn(async () => ({
      public_data: true,
      finops: true,
      dbt_dataops: true,
      ops_sla: true,
      semantic_bi: true,
    })),
  };
}

describe("LiveLocalFastApiProvider & SHA-256 verification", () => {
  it("allows live_local only on localhost / 127.0.0.1", () => {
    expect(canActivateLiveLocal("127.0.0.1")).toBe(true);
    expect(canActivateLiveLocal("localhost")).toBe(true);
    expect(canActivateLiveLocal("portal.pages.dev")).toBe(false);
  });

  it("falls back per tab to static provider when local FastAPI is unavailable", async () => {
    const fallback = createMockStaticFallback();
    const failingFetch = vi.fn(async () => new Response("unavailable", { status: 503 }));
    const provider = new LiveLocalFastApiProvider(
      fallback,
      failingFetch as unknown as typeof fetch,
      100
    );

    const res = await provider.querySql("public_data", "SELECT * FROM public_data_catalog");
    expect(res.actualMode).toBe("static");
    expect(res.fallbackReason).toContain("8001");
    expect(res.rows[0]).toEqual({ source_id: "fallback_row" });
  });

  it("returns live_local data when local FastAPI responds 200 OK", async () => {
    const fallback = createMockStaticFallback();
    const okFetch = vi.fn(async () =>
      new Response(JSON.stringify({ columns: ["id"], rows: [{ id: "live_1" }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const provider = new LiveLocalFastApiProvider(
      fallback,
      okFetch as unknown as typeof fetch,
      100
    );

    const res = await provider.querySql("finops", "SELECT id FROM finops");
    expect(res.actualMode).toBe("live_local");
    expect(res.rows[0]).toEqual({ id: "live_1" });
    expect(fallback.querySql).not.toHaveBeenCalled();
  });

  it("verifies SHA-256 digests and rejects tampered buffers", async () => {
    const bytes = new TextEncoder().encode("core-b2b-showcase-portal");
    const expected = crypto.createHash("sha256").update(bytes).digest("hex");
    expect(await verifySha256Hex(bytes.buffer, expected)).toBe(true);

    const tampered = new TextEncoder().encode("core-b2b-showcase-tamper");
    expect(await verifySha256Hex(tampered.buffer, expected)).toBe(false);
  });
});
