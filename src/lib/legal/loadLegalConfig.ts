import fs from "node:fs";
import path from "node:path";

export interface LegalConfig {
  schema_version: string;
  is_demo_placeholder: boolean;
  environment_banner: string;
  legal_name: string;
  trade_name: string;
  cnpj: string;
  physical_address: string;
  sac_email: string;
  dpo_name: string;
  dpo_email: string;
  policy_version: string;
  effective_date: string;
  jurisdiction: string;
}

export function loadLegalConfig(overridePath?: string): LegalConfig {
  const candidate = (overridePath ?? process.env.PORTAL_LEGAL_CONFIG_PATH ?? "").trim();
  const fallbackPath = path.resolve(process.cwd(), "config", "legal.example.json");
  const targetPath = candidate && fs.existsSync(candidate) ? candidate : fallbackPath;
  const raw = fs.readFileSync(targetPath, "utf-8");
  return JSON.parse(raw) as LegalConfig;
}
