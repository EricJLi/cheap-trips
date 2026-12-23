import { extract } from "./model";
import { interpret, validDate } from "./parse";

const recent = new Map<string, number[]>();
function limited(request: Request) {
  const key = request.headers.get("x-vercel-forwarded-for") ?? "local";
  const now = Date.now();
  const times = (recent.get(key) ?? []).filter((t) => now - t < 60000);
  if (times.length >= 12) return true;
  if (recent.size >= 1000) recent.delete(recent.keys().next().value);
  recent.set(key, [...times, now]);
  return false;
}
export async function POST(request: Request) {
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 4096
  )
    return new Response(null, { status: 400 });
  const body = await request.json().catch(() => null);
  const { text, today, nights, currency } = body ?? {};
  if (
    typeof text !== "string" ||
    !text.trim() ||
    text.length > 400 ||
    typeof today !== "string" ||
    !validDate(today) ||
    !Number.isInteger(nights) ||
    nights < 1 ||
    nights > 30 ||
    !["CAD", "USD", "EUR", "GBP"].includes(currency)
  )
    return new Response(null, { status: 400 });
  if (limited(request)) return new Response(null, { status: 429 });
  const ai = await extract(text, today);
  return Response.json(
    {
      ...interpret(text, today, nights, currency, ai),
      source: ai ? "Gemini" : "Built-in matching",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
