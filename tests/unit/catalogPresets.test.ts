import { describe, expect, it } from "vitest";
import {
  applyPackagePreset,
  loadProductsCatalog,
  summarizeSelection,
} from "@/lib/gtm/catalog";

describe("catalog presets and selection summary", () => {
  it("loads 10 products, 4 packages, and 9 flywheel phases", () => {
    const catalog = loadProductsCatalog();
    expect(catalog.products).toHaveLength(10);
    expect(catalog.packages).toHaveLength(4);
    expect(catalog.flywheel_phases).toHaveLength(9);
  });

  it("applies GTM package presets and deduplicates governing POPs", () => {
    const catalog = loadProductsCatalog();
    expect(applyPackagePreset(catalog, "starter")).toEqual(["P01"]);
    expect(applyPackagePreset(catalog, "growth")).toEqual(["P01", "P04"]);
    expect(applyPackagePreset(catalog, "industry_pim")).toEqual(["P01", "P09", "P03"]);

    const entIds = applyPackagePreset(catalog, "enterprise_ai_security");
    expect(entIds).toEqual(["P01", "P02", "P07", "P08", "P10"]);

    const summary = summarizeSelection(catalog, entIds);
    expect(summary.selectedProducts).toHaveLength(5);
    expect(summary.governingPops).toContain("POP_T_002");
    expect(summary.governingPops).toContain("POP_T_021");
    expect(summary.investmentMinCents).toBeGreaterThan(0);
  });
});
