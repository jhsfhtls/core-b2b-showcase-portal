import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadLegalConfig } from "@/lib/legal/loadLegalConfig";

describe("loadLegalConfig", () => {
  it("loads stateless legal.example.json when no external path is provided", () => {
    const cfg = loadLegalConfig();
    expect(cfg.is_demo_placeholder).toBe(true);
    expect(cfg.sac_email).toContain(".invalid");
    expect(cfg.dpo_email).toContain(".invalid");
  });

  it("loads an injected external file when PORTAL_LEGAL_CONFIG_PATH or override is set", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "portal-legal-"));
    const customPath = path.join(tmpDir, "legal.custom.json");
    fs.writeFileSync(
      customPath,
      JSON.stringify({
        schema_version: "1.0.0",
        is_demo_placeholder: false,
        environment_banner: "",
        legal_name: "Empresa Validada S.A.",
        trade_name: "Portal Validado",
        cnpj: "12.345.678/0001-99",
        physical_address: "Av. Exemplo, 100 - Manaus/AM",
        sac_email: "sac@empresa.com.br",
        dpo_name: "DPO Teste",
        dpo_email: "privacidade@empresa.com.br",
        policy_version: "2.0.0",
        effective_date: "2026-12-01",
        jurisdiction: "Manaus/AM",
      }),
      "utf-8"
    );
    const loaded = loadLegalConfig(customPath);
    expect(loaded.is_demo_placeholder).toBe(false);
    expect(loaded.policy_version).toBe("2.0.0");
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
