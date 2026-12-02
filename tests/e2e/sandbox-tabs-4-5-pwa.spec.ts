import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Live Demo Sandbox — Tabs 4 & 5 + PWA Offline-First (POP_T_122)", () => {
  test("renders SRE burn-rate (Tab 4), NL2SQL Firewall (Tab 5), and survives offline reload via IndexedDB", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    await page.getByTestId("sandbox-activate-btn").click();

    await page.getByTestId("sandbox-tab-ops_sla").click();
    await expect(page.locator("#sandbox-panel-ops_sla")).toContainText("99,0%", { timeout: 20_000 });
    await expect(page.locator("#sandbox-panel-ops_sla")).toContainText("America/Manaus");

    await page.getByTestId("sandbox-tab-semantic_bi").click();
    await expect(page.locator("#sandbox-panel-semantic_bi")).toContainText("TOTALYTD", { timeout: 10_000 });

    await page.getByTestId("nl2sql-input").fill("DROP TABLE semantic_nl2sql_catalog");
    await page.getByTestId("nl2sql-validate-btn").click();
    await expect(page.getByTestId("nl2sql-result")).toContainText("BLOQUEADO FIREWALL AST");

    const axeOnline = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axeOnline.violations).toEqual([]);

    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise<void>((resolve) => {
          navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), { once: true });
        });
      }
    });
    await page.waitForTimeout(400);

    await context.setOffline(true);
    await expect(page.getByTestId("pwa-network-status")).toContainText("MODO OFFLINE ATIVO");

    await page.getByTestId("pwa-enqueue-btn").click();
    await expect(page.getByTestId("pwa-queue-list")).toContainText("OS-PIM-901");
    await expect(page.getByTestId("pwa-queue-list")).toContainText("CONCLUIDA_LOCALMENTE");

    await page.reload();
    await page.getByTestId("sandbox-tab-semantic_bi").click();
    await expect(page.getByTestId("pwa-queue-list")).toContainText("OS-PIM-901");
    await expect(page.getByTestId("pwa-queue-list")).toContainText("CONCLUIDA_LOCALMENTE");

    await context.setOffline(false);
    await expect(page.getByTestId("pwa-network-status")).toContainText("REDE ONLINE");
    await page.getByTestId("pwa-sync-btn").click();
    await expect(page.getByTestId("pwa-queue-list")).toContainText("SINCRONIZADO");
    await expect(page.getByTestId("pwa-conflict-log")).toContainText("POP_T_122_FIELD_REPORT_PRECEDENCE");
  });
});
