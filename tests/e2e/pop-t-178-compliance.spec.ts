import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES = ["/", "/privacidade/", "/termos/", "/reembolso/"];

test.describe("POP_T_178 Compliance & WCAG 2.2 AA", () => {
  test("passes axe-core WCAG 2.2 AA across all legal and home routes", async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations, `Axe violations on ${route}`).toEqual([]);
    }
  });

  test("emits zero third-party network requests before cookie opt-in", async ({ page }) => {
    const externalRequests: string[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (!url.startsWith("http://127.0.0.1:4173") && !url.startsWith("data:") && !url.startsWith("blob:")) {
        externalRequests.push(url);
      }
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(externalRequests).toEqual([]);
  });

  test("renders symmetrical ANPD cookie buttons and supports keyboard + footer reopen", async ({ page }) => {
    await page.goto("/");

    const rejectBtn = page.getByTestId("cookie-reject-btn");
    const acceptBtn = page.getByTestId("cookie-accept-btn");
    await expect(rejectBtn).toBeVisible();
    await expect(acceptBtn).toBeVisible();

    const rejectBox = await rejectBtn.boundingBox();
    const acceptBox = await acceptBtn.boundingBox();
    expect(rejectBox).not.toBeNull();
    expect(acceptBox).not.toBeNull();
    expect(Math.abs((rejectBox?.height ?? 0) - (acceptBox?.height ?? 0))).toBeLessThanOrEqual(2);
    expect(Math.abs((rejectBox?.width ?? 0) - (acceptBox?.width ?? 0))).toBeLessThanOrEqual(2);

    await rejectBtn.click();
    await expect(page.getByTestId("anpd-cookie-banner")).toBeHidden();

    await page.getByTestId("footer-cookie-prefs-btn").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("skip-link navigates focus to main content via keyboard", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Ir para o conteúdo principal" });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    const main = page.locator("#conteudo-principal");
    await expect(main).toBeFocused();
  });
});
