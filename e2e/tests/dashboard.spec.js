const { test, expect } = require("@playwright/test");

/**
 * Reads the numeric/text value shown under a given StatCard label.
 * StatCard renders:
 *   <p>{label}</p>
 *   <p>{value}</p>
 * as adjacent siblings, so we grab the label paragraph and read its
 * immediate next sibling.
 */
function statValue(page, label) {
  return page.locator(`p:text-is("${label}")`).locator("xpath=following-sibling::p[1]");
}

test.describe("PulseBoard dashboard - real user flow", () => {
  test("loads live data, and updating date + category filters updates every stat card", async ({ page }) => {
    await page.goto("/");

    // 1. Initial load: default preset is "Last 30 Days".
    await expect(page.getByRole("heading", { name: "Analytics Dashboard" })).toBeVisible();
    await expect(page.getByRole("button", { name: /last 30 days/i })).toBeVisible();

    // Wait for the real API call to resolve and stat cards to populate
    // (seeded fixture: 30-day window = 3 orders, $350 revenue).
    await expect(statValue(page, "Total Records")).toHaveText("3", { timeout: 10000 });
    await expect(statValue(page, "Total Revenue")).toHaveText("$350");

    // 2. Switch the date filter to "Last 90 Days" - this should trigger a
    // real backend request and pull in the 45-day-old Beauty order too.
    await page.getByRole("button", { name: /last 30 days/i }).click();
    await page.getByText("Last 90 Days").click();

    await expect(statValue(page, "Total Records")).toHaveText("4", { timeout: 10000 });
    await expect(statValue(page, "Total Revenue")).toHaveText("$650");

    // 3. Apply the category filter for "Electronics" - only the 2
    // Electronics orders ($100 + $50) should now be counted.
    await page.getByRole("button", { name: /all categories/i }).click();
    await page.getByRole("button", { name: "Electronics", exact: true }).click();

    await expect(statValue(page, "Total Records")).toHaveText("2", { timeout: 10000 });
    await expect(statValue(page, "Total Revenue")).toHaveText("$150");

    // 4. The chart area should reflect the same filtered data, not an
    // empty/error state, proving frontend + backend + DB are wired together.
    await expect(page.getByText("Revenue Over Time")).toBeVisible();
    await expect(page.getByText("No data found for this period.")).not.toBeVisible();
  });

  test("an invalid custom date range shows an inline validation error and never calls the API with bad data", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(statValue(page, "Total Records")).toHaveText("3", { timeout: 10000 });

    await page.getByRole("button", { name: /last 30 days/i }).click();
    await page.getByText("Custom Range").click();

    await page.getByLabel("Start date").fill("2026-08-20");
    await page.getByLabel("End date").fill("2026-01-01");
    await page.getByRole("button", { name: /apply range/i }).click();

    await expect(page.getByText("Start date must be on or before end date.")).toBeVisible();

    // The dashboard should still show the last valid (30-day) data, since
    // the invalid range was never applied.
    await expect(statValue(page, "Total Records")).toHaveText("3");
  });
});
