import { describe, expect, it } from "vitest";
import {
  brlToCents,
  calculatePaybackDecimal,
  formatCentsBrl,
  formatTenthsMonths,
} from "@/lib/calculators/paybackDecimal";

describe("paybackDecimal", () => {
  it("formats integer cents deterministically without float drift", () => {
    expect(formatCentsBrl(0)).toBe("R$ 0,00");
    expect(formatCentsBrl(1234567)).toBe("R$ 12.345,67");
    expect(brlToCents(100)).toBe(10000);
    expect(brlToCents(-50)).toBe(0);
  });

  it("computes monthly inaction, annual projection, and ceiling tenths payback", () => {
    const res = calculatePaybackDecimal({
      hoursPerMonth: 100,
      hourlyRateCents: 10000,
      reworkRiskCents: 500000,
      selectedCatalogWeightCents: 500000,
      investmentMinCents: 3500000,
      investmentMaxCents: 8500000,
    });
    expect(res.monthlyManualCostCents).toBe(1000000);
    expect(res.monthlyTotalInactionCents).toBe(2000000);
    expect(res.annualInactionCents).toBe(24000000);
    expect(formatTenthsMonths(res.paybackMinTenths)).toBe("1,8 meses");
    expect(formatTenthsMonths(res.paybackMaxTenths)).toBe("4,3 meses");
  });

  it("returns null payback when monthly inaction or investment is zero", () => {
    const res = calculatePaybackDecimal({
      hoursPerMonth: 0,
      hourlyRateCents: 0,
      reworkRiskCents: 0,
      selectedCatalogWeightCents: 0,
      investmentMinCents: 100000,
      investmentMaxCents: 200000,
    });
    expect(res.paybackMinTenths).toBeNull();
    expect(formatTenthsMonths(res.paybackMinTenths)).toBe("N/A");
  });
});
