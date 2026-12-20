import { expect, test } from "@playwright/test";

test.describe("Edit, retire, reinstate", () => {
  test("file → edit the model → retire → shelf → reinstate", async ({
    page
  }) => {
    const unique = `Edit-Phantom-${Date.now()}`;

    // File
    await page.goto("/agents/new");
    await page.getByLabel("Name").fill(unique);
    await page.getByLabel("Model").fill("test-ish");
    await page.getByRole("button", { name: "Admit agent" }).click();
    await expect(page.getByRole("heading", { name: unique })).toBeVisible();

    // Edit
    await page.getByRole("link", { name: "Edit this record" }).click();
    await expect(
      page.getByRole("heading", { name: unique })
    ).toBeVisible();
    await page.getByLabel("Model").fill("test-ish-v2");
    await page.getByRole("button", { name: "Save the record" }).click();

    // Back on detail with the new model in the record line
    await expect(
      page.getByRole("heading", { name: unique })
    ).toBeVisible();
    await expect(page.getByText("test-ish-v2").first()).toBeVisible();

    // Retire → lands back on /agents, agent no longer shows
    await page
      .getByRole("button", { name: "Retire from the clinic" })
      .click();
    await expect(page).toHaveURL(/\/agents(\?|$)/);
    await expect(page.getByText(unique)).toHaveCount(0);

    // Toggle to the shelf → should see them
    await page.getByRole("link", { name: "On the shelf" }).click();
    await expect(page).toHaveURL(/\/agents\?deleted=1$/);
    await expect(page.getByText(unique).first()).toBeVisible();

    // Open the detail page — banner should say "On the shelf."
    await page.getByRole("link", { name: unique }).click();
    await expect(page.getByText("On the shelf.").first()).toBeVisible();

    // Reinstate
    await page.getByRole("button", { name: "Reinstate" }).click();
    await expect(page).toHaveURL(/\/agents\/\d+$/);
    await expect(page.getByText("On the shelf.")).toHaveCount(0);

    // And they're back in the live list
    await page.goto("/agents");
    await expect(page.getByText(unique).first()).toBeVisible();
  });
});
