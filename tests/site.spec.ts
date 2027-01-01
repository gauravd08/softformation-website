import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { titles } from "../src/routes";
test("all page links, metadata and preview boundaries", async ({ request }) => {
  const paths = ["/", ...Object.keys(titles).map((t) => "/" + t)];
  for (const path of paths) {
    const r = await request.get(path);
    expect(r.status(), path).toBe(200);
    expect(r.headers()["x-robots-tag"]).toContain("noindex");
    const body = await r.text();
    expect(body).toContain('rel="canonical"');
    for (const m of body.matchAll(/<a [^>]*href="(\/[^"?#]*)/g))
      if (m[1] === "/yard.webp" || m[1] === "/sitemap.xml") {
        expect((await request.get(m[1])).status()).toBe(200);
      } else expect(paths, path).toContain(m[1]);
  }
  for (const slug of ["privacy", "terms"])
    expect(
      (await request.get("/" + slug + ".html", { maxRedirects: 0 })).status(),
    ).toBe(308);
  expect((await request.get("/starter-page.html")).status()).toBe(404);
});
for (const width of [375, 1440])
  test("accessible workflow " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    if (width === 375) {
      await page.getByText("Menu", { exact: true }).click();
      await expect(page.locator("details nav")).toBeVisible();
      await page.getByText("Menu", { exact: true }).click();
    }
    for (const label of [
      "Run example",
      "Review suggestion",
      "Approve change",
      "Run again",
    ])
      await page.getByRole("button", { name: label }).click();
    for (const url of ["/", "/contact", "/services", "/privacy"]) {
      if (url != "/") await page.goto(url);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        url,
      ).toBeTruthy();
      const report = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        report.violations.map((v) => [v.id, v.nodes[0].target]),
        url,
      ).toEqual([]);
    }
  });
test("inquiry rejects invalid data and retains unsent message", async ({
  page,
  request,
}) => {
  const headers = { origin: "http://127.0.0.1:3100" };
  expect(
    (await request.post("/api/inquiry", { headers, data: {} })).status(),
  ).toBe(400);
  expect((await request.post("/api/inquiry", { data: {} })).status()).toBe(403);
  await page.goto("/contact?topic=Automation");
  await expect(page.getByLabel("Project topic")).toHaveValue("Automation");
  await page.getByLabel("Full name").fill("Example");
  await page.getByLabel("Work email").fill("test@example.org");
  const field = page.getByLabel("Project description");
  await field.fill("A test workflow for automation");
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.getByRole("status").first()).toContainText("unavailable");
  await expect(field).toHaveValue("A test workflow for automation");
  for (let i = 0; i < 4; i++)
    await request.post("/api/inquiry", { headers, data: {} });
  expect(
    (await request.post("/api/inquiry", { headers, data: {} })).status(),
  ).toBe(429);
});
test("work filters, menu dismissal and cookie preference", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/work");
  await page.getByRole("button", { name: "Tracking" }).click();
  await expect(page.locator(".rows a:visible")).toHaveCount(1);
  await page.getByText("Menu", { exact: true }).click();
  await page.locator("details nav").getByText("Insights").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Engineering insights",
  );
  await expect(page.locator("details nav")).toBeHidden();
  await page.goto("/cookies");
  await page.getByText("Accept all").click();
  await page.reload();
  await expect(page.getByText("Current preference · All")).toBeVisible();
});
test("reduced motion and orbital controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.getByLabel("Play motion")).toBeVisible();
  const art = page.locator(".artifact canvas");
  const before = await art.screenshot();
  await page.getByLabel("Next form").click();
  await expect(
    page.getByText("02 / Automation", { exact: true }),
  ).toBeVisible();
  expect((await art.screenshot()).equals(before)).toBeFalsy();
  await page.getByLabel("Play motion").click();
  await page.getByLabel("Pause motion").click();
  await page.getByLabel("Previous form").click();
  await expect(
    page.getByText("01 / Intelligence", { exact: true }),
  ).toBeVisible();
});
test("WebGL scene draws a persistent mesh and responds to the keyboard", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const canvas = page.locator(".artifact canvas[data-rendered]");
  await expect(canvas).toBeVisible();
  const snapshot = () =>
    canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL().length);
  await expect.poll(snapshot).toBeGreaterThan(50000);
  const before = await snapshot();
  await canvas.press("ArrowRight");
  await expect.poll(snapshot).not.toEqual(before);
});
test("content stays accessible without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(
      HTMLCanvasElement.prototype,
      "transferControlToOffscreen",
      { value: undefined },
    );
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: () => null,
    });
  });
  await page.goto("/");
  await expect(page.locator(".fallback")).toBeVisible();
  await page.getByRole("button", { name: "Next form" }).click();
  await expect(
    page.getByRole("link", { name: "Explore automation" }),
  ).toBeVisible();
});
test("animated scene responds to steering after pausing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const canvas = page.locator(".artifact canvas[data-rendered]");
  await expect(canvas).toBeVisible();
  await page.getByLabel("Pause motion").click();
  await page.waitForTimeout(450);
  const bounds = await canvas.boundingBox();
  if (!bounds) throw Error("Missing scene bounds");
  const x = bounds.x + bounds.width / 2,
    y = bounds.y + bounds.height / 2;
  const first = await canvas.screenshot();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 95, y - 60, { steps: 6 });
  await page.mouse.up();
  await expect
    .poll(async () => first.equals(await canvas.screenshot()))
    .toBeFalsy();
});
