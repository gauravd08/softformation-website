import { test, expect } from "@playwright/test";
import { titles } from "../src/routes";
import { origin, email } from "../src/site";
import { POST } from "../src/app/api/inquiry/route";

test("preview crawl policy, redirects and per-page search metadata", async ({
  request,
}) => {
  const paths = ["", ...Object.keys(titles)].map((k) => "/" + k);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort(),
  ).toEqual(paths.map((p) => origin + p).sort());
  expect(await (await request.get("/robots.txt")).text()).toMatch(
    /^Disallow: \/$/m,
  );
  for (const [from, to] of [
    ["/index.html", "/"],
    ["/book-a-consultation", "/contact?topic=consultation"],
    ["/privacy.html", "/privacy"],
    ["/terms.html", "/terms"],
  ]) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toBe(to);
  }
  const descriptions = new Set<string>();
  for (const path of paths) {
    const res = await request.get(path);
    expect(res.headers()["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(res.headers()["x-content-type-options"]).toBe("nosniff");
    const html = await res.text();
    expect(html.match(/<h1[ >]/g), path).toHaveLength(1);
    expect(html.match(/rel="canonical"/g), path).toHaveLength(1);
    for (const pattern of [
      /rel="canonical" href="([^"]+)"/,
      /property="og:url" content="([^"]+)"/,
    ]) {
      const url = html.match(pattern)?.[1];
      expect(url, path).toBeTruthy();
      expect(new URL(url!).href, path).toBe(origin + path);
    }
    const description = html.match(/name="description" content="([^"]+)"/)?.[1];
    expect(description, path).toBeTruthy();
    expect(descriptions.has(description!), path).toBe(false);
    descriptions.add(description!);
    const schema = [
      ...html.matchAll(
        /<script type="application\/ld\+json">([^<]+)<\/script>/g,
      ),
    ].map((m) => JSON.parse(m[1]));
    expect(schema.some((x) => x["@type"] === "Organization")).toBe(true);
    if (path !== "/")
      expect(
        schema
          .find((x) => x["@type"] === "BreadcrumbList")
          ?.itemListElement.at(-1).item,
      ).toBe(origin + path);
  }
});

test("inquiry provider acceptance, retry, rejection and input boundaries", async () => {
  const local = "http://127.0.0.1:3100";
  const original = global.fetch;
  const env = process.env;
  const headers = { origin: local, "content-type": "application/json" };
  const data = {
    name: "Test",
    company: "",
    website: "",
    topic: "",
    email: "test@example.org",
    message: "Request a software consultation",
  };
  const submit = (body: object) =>
    POST(
      new Request(local + "/api/inquiry", {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      }),
    );
  const calls: Request[] = [];
  try {
    process.env = {
      ...env,
      INQUIRY_ORIGIN: local,
      RESEND_API_KEY: "mock",
      INQUIRY_FROM: "mock@example.org",
    };
    global.fetch = async (url, init) => {
      calls.push(new Request(url, init));
      return calls.length === 1
        ? new Response(null, { status: 503 })
        : Response.json({ id: "sample" });
    };
    expect((await submit({ ...data, website: "spam" })).status).toBe(400);
    expect((await submit({ ...data, message: "a".repeat(20100) })).status).toBe(
      413,
    );
    expect(calls).toHaveLength(0);
    expect((await submit(data)).status).toBe(502);
    expect((await submit(data)).status).toBe(200);
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toBe("https://api.resend.com/emails");
    expect(await calls[0].json()).toMatchObject({
      to: [email],
      reply_to: data.email,
      from: "mock@example.org",
      text: expect.stringContaining(data.message),
    });
    const key = calls[0].headers.get("Idempotency-Key");
    expect(key).toBeTruthy();
    expect(calls[1].headers.get("Idempotency-Key")).toBe(key);
  } finally {
    global.fetch = original;
    process.env = env;
  }
});
