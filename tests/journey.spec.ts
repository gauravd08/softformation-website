import { test, expect } from "@playwright/test";
test("hands-on examples and scroll-linked camera", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const press = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await expect(page.locator(".artifact canvas[data-rendered]")).toBeVisible();
  await page.mouse.wheel(0, 520);
  await expect
    .poll(() =>
      page
        .locator(".marquee")
        .evaluate((n) => Number(getComputedStyle(n).opacity)),
    )
    .toBeLessThan(0.7);
  await press("Dutch");
  await expect(page.locator("[lang=nl]")).toContainText("vrijdag");
  await press("Drive inside");
  await press("Find the bay");
  await expect(page.locator("#tracking")).toContainText("Bay 3");
  await page.locator("#product").scrollIntoViewIfNeeded();
  await expect(page.locator(".device canvas")).toBeVisible({ timeout: 15000 });
  await press("Assemble");
  await press("Silver");
  await press("Rotate device");
  await expect(page.getByRole("button", { name: "Graphite" })).toBeVisible();
  await press("Next step");
  await expect(page.locator("#systems")).toContainText("worker can process");
  await page.locator(".bus button").last().click();
  await expect(page.locator("#systems")).toContainText("Record the outcome");
  expect(errors).toEqual([]);
});
