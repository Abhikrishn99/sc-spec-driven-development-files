import { expect, test } from "@playwright/test";

test("home page shows clinic name and at least one migration", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("AgentClinic");
  await expect(page.getByText("The clinic is open.")).toBeVisible();

  const migrations = page.locator("section ul li");
  await expect(migrations.first()).toBeVisible();
  await expect(migrations.first()).toContainText(".sql");
});
