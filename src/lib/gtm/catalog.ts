import fs from "node:fs";
import path from "node:path";
import type { ProductsCatalog } from "./catalogShared";

export * from "./catalogShared";

export function loadProductsCatalog(overridePath?: string): ProductsCatalog {
  const targetPath =
    overridePath ?? path.resolve(process.cwd(), "config", "products_catalog.json");
  const raw = fs.readFileSync(targetPath, "utf-8");
  return JSON.parse(raw) as ProductsCatalog;
}
