import { createHmac, randomUUID } from "node:crypto";
import { places, airports, day } from "../../data";

function quote(amount: number, currency: unknown) {
  return Number.isFinite(amount) &&
    amount > 0 &&
    typeof currency === "string" &&
    /^[A-Z]{3}$/.test(currency)
    ? { amount, currency }
    : { amount: null, currency: null };
}
function clock(value: string) {
  return value.match(
    /^\d{4}-\d{2}-\d{2}[T ]([01]\d:[0-5]\d|2[0-3]:[0-5]\d)/,
  )?.[1];
}
const root = "https://evolvemcp.routestack.ai/mcp/";
async function post(path: string, data: object, token?: string) {
  const response = await fetch(root + path, {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(path === "hotel/search-hotels" ? 90000 : 20000),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw Error("Provider unavailable");
  return response.json();
}
async function authenticate() {
  const { ROUTESTACK_API_KEY: apiKey, ROUTESTACK_API_SECRET: secret } =
    process.env;
  if (!apiKey?.startsWith("test_rst_") || !secret?.startsWith("test_"))
    throw Error("Sandbox required");
  const timestamp = Math.floor(Date.now() / 1000),
    nonce = randomUUID();
  const hmac = createHmac("sha256", secret)
    .update([apiKey, timestamp, nonce].join(":"))
    .digest("base64url");
  const { token } = await post("auth/partner-token", {
    apiKey,
    timestamp,
    nonce,
    hmac,
  });
  if (!token || typeof token !== "string") throw Error("Authentication failed");
  return token;
}
let requests: number[] = [];
export async function POST(req: Request) {
  const input = await req.json().catch(() => null);
  const { kind, origin, id, start, nights, people } = input ?? {};
  const p = places.find((x) => x.id === id);
  if (
    !p ||
    !["flight", "hotel"].includes(kind) ||
    !airports.some((a) => a.code === origin) ||
    origin === p.code ||
    !Number.isSafeInteger(start) ||
    start % day ||
    start < Date.now() - day ||
    start > Date.now() + 730 * day ||
    !Number.isInteger(nights) ||
    nights < 1 ||
    nights > 30 ||
    !Number.isInteger(people) ||
    people < 1 ||
    people > 12
  )
    return Response.json(
      { error: "Check dates and travellers." },
      { status: 400 },
    );
  requests = requests.filter((t) => Date.now() - t < 60000);
  if (requests.length >= 12)
    return Response.json(
      { error: "Please wait a minute before retrying." },
      { status: 429 },
    );
  requests.push(Date.now());
  const checkIn = new Date(start).toISOString().slice(0, 10),
    checkOut = new Date(start + nights * day).toISOString().slice(0, 10);
  try {
    const token = await authenticate();
    if (kind === "flight") {
      const { sessionId } = await post("flight/session", {}, token);
      if (!sessionId) throw Error();
      const f = await post(
        "flight/search",
        {
          sessionId,
          origin,
          destination: p.code,
          type: "RoundTrip",
          tripType: "RoundTrip",
          departureDate: checkIn,
          returnDate: checkOut,
          adults: people,
          children: 0,
          infants: 0,
          cabin: "Economy",
          page: 1,
          limit: 20,
        },
        token,
      );
      if (!f.success && !/flights not found/i.test(f.message)) throw Error();
      const offers = [];
      for (const row of f.result ?? []) {
        const legs = row.flights;
        if (
          !Array.isArray(legs) ||
          legs[0]?.departure !== origin ||
          !legs[0]?.departureTime?.startsWith(checkIn) ||
          legs.at(-1)?.arrival !== origin ||
          !legs.some(
            (l) =>
              l.legindicator === 1 &&
              l.departure === p.code &&
              l.departureTime?.startsWith(checkOut),
          )
        )
          continue;
        const fare = Number(row.showOurprice ?? row.ourprice);
        if (typeof legs[0].airline === "string" && legs[0].airline.trim()) {
          const inbound = legs.find(
            (l) =>
              l.legindicator === 1 &&
              l.departure === p.code &&
              l.departureTime?.startsWith(checkOut),
          );
          offers.push({
            name: legs[0].airline.trim(),
            ...quote(fare, f.currency),
            departure: clock(legs[0].departureTime),
            returning: clock(inbound.departureTime),
          });
        }
      }
      return Response.json({ offers: offers.slice(0, 3) });
    }
    const locations = await post(
      "hotel/search-destinations",
      { query: p.city, type: "DESTINATION" },
      token,
    );
    if (!Array.isArray(locations.result)) throw Error();
    const city = locations.result.find(
      (a: { type: string; coordinates?: { lat: number; long: number } }) =>
        /city|region|destination/i.test(a.type) &&
        a.coordinates &&
        Math.hypot(a.coordinates.lat - p.lat, a.coordinates.long - p.lng) < 1.5,
    );
    if (!city)
      return Response.json({
        offers: [],
        error: "No hotel listings for this destination.",
      });
    const rooms = Array.from({ length: Math.ceil(people / 2) }, (_, i) => ({
      adults: Math.min(2, people - i * 2),
      children: 0,
      childAges: [],
    }));
    const h = await post(
      "hotel/search-hotels",
      {
        destinationId: city.id,
        destinationType: city.type,
        lat: city.coordinates.lat,
        long: city.coordinates.long,
        checkIn,
        checkOut,
        roomCount: rooms.length,
        rooms,
        currency: "USD",
        page: 1,
        limit: 20,
      },
      token,
    );
    const rows = h.result?.result;
    if (!Array.isArray(rows) || h.success === false) throw Error();
    const offers = [];
    for (const hotel of rows) {
      const name = hotel.hotelName ?? hotel.name;
      const rate = Number(hotel.publishedRate);
      if (typeof name === "string" && name.trim())
        offers.push({ name: name.trim(), ...quote(rate, h.result.currency) });
    }
    return Response.json({ offers: offers.slice(0, 3) });
  } catch {
    return Response.json(
      { error: "Unable to check availability. Try again later." },
      { status: 502 },
    );
  }
}
