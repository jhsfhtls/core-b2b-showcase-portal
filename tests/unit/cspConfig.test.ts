import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildCspHeaderValue } from "@/lib/security/cspConfig";

describe("cspConfig", () => {
  it("enforces wasm-unsafe-eval without broad unsafe-eval or external font hosts", () => {
    const csp = buildCspHeaderValue();
    expect(csp).toContain("'wasm-unsafe-eval'");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).not.toContain("fonts.googleapis.com");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it("matches public/_headers and vercel.json", () => {
    const csp = buildCspHeaderValue();
    const headersFile = fs.readFileSync(path.resolve(process.cwd(), "public", "_headers"), "utf-8");
    const vercelFile = fs.readFileSync(path.resolve(process.cwd(), "vercel.json"), "utf-8");
    expect(headersFile).toContain(csp);
    expect(vercelFile).toContain(csp);
  });
});
