import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Live Demo Sandbox — Tabs 1, 2 & 3 (DuckDB-Wasm)", () => {
  test("queries local ZSTD snapshots via DuckDB-Wasm with zero external requests and passes axe-core", async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (!url.startsWith("http://127.0.0.1:4173") && !url.startsWith("data:") && !url.startsWith("blob:")) {
        externalRequests.push(url);
      }
    });

    await page.goto("/");
    await expect(page.getByTestId("truthfulness-badge")).toContainText("[MODO SNAPSHOT SINTÉTICO PÚBLICO]");

    await page.getByTestId("sandbox-activate-btn").click();
    await expect(page.getByTestId("tab1-total-count")).toHaveText("114", { timeout: 20_000 });
    await expect(page.getByTestId("tab1-govbr-count")).toHaveText("85");
    await expect(page.getByTestId("tab1-global-count")).toHaveText("29");

    await page.getByLabel("Filtrar origem das fontes públicas").selectOption("GOV_BR");
    await expect(page.locator("#sandbox-panel-public_data tbody tr").first()).toContainText("GOV_BR");

    const tab1 = page.getByTestId("sandbox-tab-public_data");
    await tab1.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("sandbox-tab-finops")).toBeFocused();
    await expect(page.locator("#sandbox-panel-finops")).toContainText("DECIMAL(18,4)");
    await expect(page.locator("#sandbox-panel-finops")).toContainText("AI_WATERFALL");

    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("sandbox-tab-dbt_dataops")).toBeFocused();
    await expect(page.getByTestId("tab3-rules-count")).toContainText("25", { timeout: 10_000 });
    await expect(page.locator("#sandbox-panel-dbt_dataops")).toContainText("ODCS v3.1");
    await expect(page.locator("#sandbox-panel-dbt_dataops")).toContainText("bronze_erp_orders");

    expect(externalRequests).toEqual([]);

    const axeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });
});
