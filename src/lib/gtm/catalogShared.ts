export interface ProductModule {
  id: string;
  code: string;
  name: string;
  short_name: string;
  category: string;
  governing_pops: string[];
  satellite_repo: string;
  monthly_inaction_weight_cents: number;
  base_investment_min_cents: number;
  base_investment_max_cents: number;
}

export interface GtmPackage {
  id: string;
  name: string;
  product_ids: string[];
  target_profile: string;
  initial_sprint_summary: string;
}

export interface FlywheelPhase {
  phase: number;
  name: string;
  pop: string;
}

export interface ProductsCatalog {
  schema_version: string;
  products: ProductModule[];
  packages: GtmPackage[];
  flywheel_phases: FlywheelPhase[];
}

export interface SelectionSummary {
  selectedProducts: ProductModule[];
  governingPops: string[];
  satelliteRepos: string[];
  inactionWeightCents: number;
  investmentMinCents: number;
  investmentMaxCents: number;
}

export function applyPackagePreset(catalog: ProductsCatalog, packageId: string): string[] {
  const pkg = catalog.packages.find((item) => item.id === packageId);
  if (!pkg) return [];
  const validIds = new Set(catalog.products.map((p) => p.id));
  return pkg.product_ids.filter((id) => validIds.has(id));
}

export function summarizeSelection(
  catalog: ProductsCatalog,
  selectedIds: readonly string[]
): SelectionSummary {
  const selectedSet = new Set(selectedIds);
  const selectedProducts = catalog.products.filter((p) => selectedSet.has(p.id));
  const pops = new Set<string>();
  const repos = new Set<string>();
  let inactionWeightCents = 0;
  let investmentMinCents = 0;
  let investmentMaxCents = 0;

  for (const prod of selectedProducts) {
    for (const pop of prod.governing_pops) pops.add(pop);
    repos.add(prod.satellite_repo);
    inactionWeightCents += prod.monthly_inaction_weight_cents;
    investmentMinCents += prod.base_investment_min_cents;
    investmentMaxCents += prod.base_investment_max_cents;
  }

  return {
    selectedProducts,
    governingPops: Array.from(pops),
    satelliteRepos: Array.from(repos),
    inactionWeightCents,
    investmentMinCents,
    investmentMaxCents,
  };
}
