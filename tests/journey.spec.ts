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
  await page.locator("#tracking").scrollIntoViewIfNeeded();
  await expect(page.locator("#tracking canvas[data-ready]")).toBeVisible({
    timeout: 15000,
  });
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
test("agent handoffs stop at approval and release can roll back", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const network = page.locator("#network");
  await network.scrollIntoViewIfNeeded();
  await expect(network.locator("[data-lit]")).toBeVisible({ timeout: 15000 });
  const canvas = network.locator("canvas");
  const before = await canvas.screenshot();
  await canvas.press("ArrowRight");
  await expect
    .poll(async () => before.equals(await canvas.screenshot()))
    .toBe(false);
  await network.getByText("Legal", { exact: true }).click();
  await expect(network).toContainText("compliance review");
  await network.getByText("Run campaign").click();
  for (const stage of [
    "Research finds",
    "Marketing chooses",
    "Content drafts",
    "Human approval",
  ]) {
    await network.getByText("Next handoff").click();
    await expect(network).toContainText(stage);
  }
  await network.getByText("Approve draft").click();
  await expect(network).toContainText("Nothing was published");
  const cloud = page.locator("#delivery");
  for (const name of ["Test", "Canary", "Fail health check"])
    await cloud.getByRole("button", { name, exact: true }).click();
  await expect(cloud).toContainText("restores traffic");
});
test("portfolio narrative, service focus and contact topic", async ({
  page,
}) => {
  await page.goto("/work");
  await page.getByRole("button", { name: "Content", exact: true }).click();
  await expect(page.locator(".rows a:visible")).toHaveCount(2);
  await page.locator('.rows a[href="/work/publishing"]').click();
  await page.locator(".sequence button").nth(1).click();
  await expect(page.locator(".sequence p")).toContainText("Azure AI");
  await page.getByRole("link", { name: "Discuss this with us" }).click();
  await expect(page.locator("[name=topic]")).toHaveValue(
    "One newsroom, two languages",
  );
  await page.goto("/services");
  await page.locator('.rows a[href="/services/cloud-devops"]').focus();
  await expect(page.locator(".directory aside .tile2")).toBeVisible();
});
test("hands-free demo loop and pause", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  for (const [selector, check] of [
    ["#network", ".cue p"],
    ["#ai-services", ".readout p"],
    ["#voice", ".readout p"],
    ["#tracking", ".readout p"],
    ["#product", ".switch"],
    ["#systems", ".readout p"],
    ["#delivery", ".demo p"],
  ]) {
    const section = page.locator(selector);
    await section.evaluate((n) => n.scrollIntoView({ block: "center" }));
    const demo = selector === "#network" ? section.locator(".mind") : section;
    await expect(demo).toHaveAttribute("data-playing", "true");
    const sample = section.locator(check);
    const first = await sample.innerText();
    await expect
      .poll(() => sample.innerText(), { timeout: 12000 })
      .not.toBe(first);
  }
  const deployment = page.locator("#delivery");
  await deployment
    .getByRole("button", { name: "Pause deployment demo" })
    .click();
  const frozen = await deployment.locator(".demo p").innerText();
  await page.waitForTimeout(4600);
  await expect(deployment.locator(".demo p")).toHaveText(frozen);
  await deployment
    .getByRole("button", { name: "Play deployment demo" })
    .click();
  await expect
    .poll(() => deployment.locator(".demo p").innerText(), { timeout: 9000 })
    .not.toBe(frozen);
});
