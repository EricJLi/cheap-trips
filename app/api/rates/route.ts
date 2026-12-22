// Frankfurter publishes one reference rate per working day.
export async function GET() {
  try {
    const response = await fetch(
      "https://api.frankfurter.dev/v1/latest?base=CAD&symbols=USD,EUR,GBP",
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(6500),
      },
    );
    if (!response.ok) throw Error();
    const { base, date, rates } = await response.json();
    const age = Date.now() - Date.parse(date);
    if (
      base !== "CAD" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(age) ||
      age < -86400000 ||
      age > 7 * 86400000 ||
      ![rates.USD, rates.EUR, rates.GBP].every(
        (v) => Number.isFinite(v) && v > 0,
      )
    )
      throw Error();
    const { USD, EUR, GBP } = rates;
    return Response.json(
      { date, rates: { CAD: 1, USD, EUR, GBP } },
      { headers: { "Cache-Control": "private, max-age=900" } },
    );
  } catch {
    return Response.json(
      { error: "Exchange rates unavailable" },
      { status: 503 },
    );
  }
}
