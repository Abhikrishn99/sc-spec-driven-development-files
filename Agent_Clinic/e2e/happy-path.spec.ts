import { expect, test } from "@playwright/test";

test.describe("MVP happy path", () => {
  test("create an agent, book an appointment for them, see it on the calendar", async ({
    page
  }) => {
    const unique = `Phantom-${Date.now()}`;

    await page.goto("/agents/new");
    await expect(
      page.getByRole("heading", { name: "File a new agent" })
    ).toBeVisible();

    await page.getByLabel("Name").fill(unique);
    await page.getByLabel("Model").fill("test-ish");
    await page.getByLabel("Intake notes").fill("Here for the walking skeleton.");
    await page.getByRole("button", { name: "Admit agent" }).click();

    // Detail page should render the agent's name.
    await expect(
      page.getByRole("heading", { name: unique })
    ).toBeVisible();

    // Appointments → new.
    await page.goto("/appointments/new");
    await expect(
      page.getByRole("heading", { name: "Schedule an appointment" })
    ).toBeVisible();

    // Pick our brand-new agent by their unique name.
    await page.getByLabel("Agent").selectOption({ label: unique });

    // Any therapy that's present from the seed fixture — we grab the first
    // non-placeholder <option>.
    const therapySelect = page.getByLabel("Therapy");
    const firstTherapy = await therapySelect
      .locator("option:not([disabled])")
      .first()
      .textContent();
    expect(firstTherapy, "seed fixture should provide at least one therapy").toBeTruthy();
    await therapySelect.selectOption({ label: firstTherapy!.trim() });

    // 25 hours from now — safe across timezones.
    const whenDate = new Date(Date.now() + 25 * 60 * 60 * 1000);
    const whenISO = whenDate.toISOString().slice(0, 16);
    await page.getByLabel("When").fill(whenISO);
    await page.getByRole("button", { name: "Put on the calendar" }).click();

    // Land on upcoming tab, see our unique agent name on a row.
    await expect(page).toHaveURL(/\/appointments\?tab=upcoming$/);
    await expect(page.getByText(unique).first()).toBeVisible();

    // Dashboard reflects the new appointment on the Next-appointment tile.
    // (The 25h slot might fall under "Today" or "Upcoming" depending on
    //  timezone; we only assert the headline tile shows a value rather than —.)
    await page.goto("/");
    const nextTile = page.getByRole("link", { name: /Next appointment/ });
    await expect(nextTile).toBeVisible();
    await expect(nextTile).not.toContainText("—");
  });
});
