import { z } from "zod";
import { email } from "@/site";
import { createHash } from "node:crypto";
const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  topic: z.string().max(140),
  company: z.string().max(120),
  message: z.string().trim().min(15).max(3000),
  website: z.literal(""),
});
const attempts = new Map<string, { count: number; until: number }>();
function allowed(req: Request) {
  const now = Date.now();
  for (const [k, v] of attempts) if (v.until <= now) attempts.delete(k);
  const key =
    process.env.TRUST_PROXY === "true"
      ? req.headers.get("x-real-ip") || "shared"
      : "shared";
  const bucket = attempts.get(key) || { count: 0, until: now + 600000 };
  if (attempts.size >= 10000 && !attempts.has(key)) return false;
  attempts.set(key, bucket);
  return ++bucket.count <= 5;
}
const reject = (status: number) => Response.json({ ok: false }, { status });
export async function POST(req: Request) {
  if (
    req.headers.get("origin") !==
    (process.env.INQUIRY_ORIGIN || new URL(req.url).origin)
  )
    return reject(403);
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return reject(415);
  if (!allowed(req)) return reject(429);
  const reader = req.body?.getReader();
  if (!reader) return reject(400);
  let body = "";
  try {
    const decoder = new TextDecoder();
    let size = 0;
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.length;
      if (size > 20000) {
        await reader.cancel();
        return reject(413);
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    body += decoder.decode();
  } catch {
    return reject(400);
  }
  const parsed = schema.safeParse(
    await Promise.resolve()
      .then(() => JSON.parse(body))
      .catch(() => null),
  );
  if (!parsed.success) return reject(400);
  const { RESEND_API_KEY, INQUIRY_FROM } = process.env;
  if (!RESEND_API_KEY || !INQUIRY_FROM) return reject(503);
  const data = parsed.data;
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": createHash("sha256")
          .update(JSON.stringify(data))
          .digest("hex"),
      },
      body: JSON.stringify({
        from: INQUIRY_FROM,
        to: [email],
        subject: "Softformation website inquiry",
        reply_to: data.email,
        text: [
          data.name,
          data.email,
          data.company,
          data.topic,
          data.message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (result.ok && (await result.json()).id)
      return Response.json({ ok: true });
  } catch {}
  return reject(502);
}
