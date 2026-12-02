import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("GTM Funnel, P01..P10 Configurator & LGPD Form", () => {
  test("switches all 4 GTM package presets and updates investment & simulator", async ({ page }) => {
    await page.goto("/");
    const invRange = page.getByTestId("config-investment-range");
    await expect(invRange).toContainText("R$ 35.000,00");

    await page.getByTestId("preset-growth").click();
    await expect(page.getByTestId("module-P04")).toHaveAttribute("aria-pressed", "true");
    await expect(invRange).toContainText("R$ 53.000,00");

    await page.getByTestId("preset-industry_pim").click();
    await expect(page.getByTestId("module-P09")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("module-P03")).toHaveAttribute("aria-pressed", "true");

    await page.getByTestId("preset-enterprise_ai_security").click();
    await expect(page.getByTestId("module-P10")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("sim-monthly-inaction")).toContainText("R$");
  });

  test("enforces unchecked LGPD checkboxes, submits cleanly without URL PII, and passes axe-core", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#auditoria-expressa");
    const checkboxes = section.locator('input[type="checkbox"]');
    await expect(checkboxes).toHaveCount(2);
    await expect(checkboxes.nth(0)).not.toBeChecked();
    await expect(checkboxes.nth(1)).not.toBeChecked();

    await section.getByLabel(/Nome completo/i).fill("Maria Consultora Teste");
    await section.getByLabel(/E-mail corporativo/i).fill("maria.teste@empresa.invalid");
    await section.getByLabel(/Contexto resumido/i).fill("Integração ERP e BI em Manaus");
    await checkboxes.nth(0).check();

    await page.getByTestId("lead-submit-btn").click();
    await expect(page.getByTestId("lead-form-receipt")).toBeVisible();
    expect(page.url()).not.toContain("maria.teste");
    expect(page.url()).not.toContain("email=");

    const axeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });
});
