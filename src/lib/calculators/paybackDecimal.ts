export interface PaybackInput {
  hoursPerMonth: number;
  hourlyRateCents: number;
  reworkRiskCents: number;
  selectedCatalogWeightCents: number;
  investmentMinCents: number;
  investmentMaxCents: number;
}

export interface PaybackResult {
  monthlyManualCostCents: number;
  monthlyTotalInactionCents: number;
  annualInactionCents: number;
  paybackMinTenths: number | null;
  paybackMaxTenths: number | null;
}

function clampNonNegativeInt(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(Math.trunc(value), Number.MAX_SAFE_INTEGER);
}

export function brlToCents(wholeBrl: number): number {
  const safeWhole = clampNonNegativeInt(wholeBrl);
  return Math.min(safeWhole * 100, Number.MAX_SAFE_INTEGER);
}

export function formatCentsBrl(cents: number): string {
  const isNegative = cents < 0;
  const abs = clampNonNegativeInt(Math.abs(Math.trunc(cents)));
  const intPart = Math.trunc(abs / 100);
  const fracPart = String(abs % 100).padStart(2, "0");
  const intStr = String(intPart).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${isNegative ? "-" : ""}R$ ${intStr},${fracPart}`;
}

export function formatTenthsMonths(tenths: number | null): string {
  if (tenths === null) return "N/A";
  const safe = clampNonNegativeInt(tenths);
  const whole = Math.trunc(safe / 10);
  const rem = safe % 10;
  return `${whole},${rem} meses`;
}

function computePaybackTenths(investmentCents: number, monthlyInactionCents: number): number | null {
  if (investmentCents <= 0 || monthlyInactionCents <= 0) return null;
  return Math.ceil((investmentCents * 10) / monthlyInactionCents);
}

export function calculatePaybackDecimal(input: PaybackInput): PaybackResult {
  const hours = clampNonNegativeInt(input.hoursPerMonth);
  const rateCents = clampNonNegativeInt(input.hourlyRateCents);
  const reworkCents = clampNonNegativeInt(input.reworkRiskCents);
  const weightCents = clampNonNegativeInt(input.selectedCatalogWeightCents);
  const invMin = clampNonNegativeInt(input.investmentMinCents);
  const invMax = clampNonNegativeInt(input.investmentMaxCents);

  const monthlyManualCostCents = hours * rateCents;
  const monthlyTotalInactionCents = monthlyManualCostCents + reworkCents + weightCents;
  const annualInactionCents = monthlyTotalInactionCents * 12;

  return {
    monthlyManualCostCents,
    monthlyTotalInactionCents,
    annualInactionCents,
    paybackMinTenths: computePaybackTenths(invMin, monthlyTotalInactionCents),
    paybackMaxTenths: computePaybackTenths(invMax, monthlyTotalInactionCents),
  };
}
