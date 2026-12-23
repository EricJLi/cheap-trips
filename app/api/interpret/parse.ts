import { parse } from "chrono-node";
import { airports, places, day } from "../../data";
import { classify } from "./interests";
import type { Extraction } from "./model";

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
const origins = airports
  .map((a) => ({ city: normalize(a.city), code: a.code }))
  .sort((a, b) => b.city.length - a.city.length);
const destinations = [
  ...new Set(places.flatMap((p) => [p.city, p.country, p.code])),
]
  .map((name) => ({ name, token: normalize(name) }))
  .sort((a, b) => b.token.length - a.token.length);
function destinationIn(input: string) {
  for (const match of input.matchAll(
    /\b(?:to|visit|visiting|in)\s+(?=([a-z].*))/g,
  )) {
    const tail = match[1];
    const place = destinations.find(
      ({ token }) =>
        tail.startsWith(token) && !/[a-z]/.test(tail.charAt(token.length)),
    );
    if (place) return place.name;
  }
}
function airport(s: string) {
  const input = normalize(s);
  const code = origins.find((a) => input === a.code.toLowerCase());
  if (code) return code.code;
  const matches = origins.filter((a) => input === a.city);
  return matches.length === 1 ? matches[0].code : undefined;
}
const words =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(
    " ",
  );
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export function validDate(s: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    iso(Date.parse(s)) === s
  );
}
function dates(
  input: string,
  today: string,
  ai: Extraction,
  stay: number | undefined,
  current: number,
) {
  const weekend = /\b(?:this |next )?weekend\b/.test(input);
  const dates = parse(
    input,
    { instant: new Date(today + "T12:00Z"), timezone: 0 },
    { forwardDate: true },
  );
  const date = (c: (typeof dates)[number]["start"]) =>
    iso(Date.UTC(c.get("year"), c.get("month") - 1, c.get("day")));
  const start = dates[0]?.start,
    end = dates[0]?.end ?? dates[1]?.start;
  let from = start ? date(start) : ai.from,
    to = end ? date(end) : ai.to;
  let nights = stay ?? (weekend ? 2 : current);
  if (
    start &&
    !start.isCertain("day") &&
    !end &&
    !weekend &&
    start.isCertain("month")
  ) {
    from = iso(Date.UTC(start.get("year"), start.get("month") - 1, 1));
    to = iso(Date.UTC(start.get("year"), start.get("month"), 0));
    if (from < today && to >= today) from = today;
  } else if (start && /\bnext month\b/.test(input) && !end) {
    from = iso(Date.UTC(start.get("year"), start.get("month") - 1, 1));
    to = iso(Date.UTC(start.get("year"), start.get("month"), 0));
  } else if (from && to && !stay && validDate(from) && validDate(to)) {
    const gap = (Date.parse(to) - Date.parse(from)) / day;
    if (
      gap > 0 &&
      gap <= 30 &&
      start?.isCertain("day") &&
      end?.isCertain("day")
    )
      nights = gap;
  }
  if (!Number.isInteger(nights) || nights < 1 || nights > 30)
    throw Error("Choose a stay of 1–30 nights.");
  if (from && !to && validDate(from)) to = iso(Date.parse(from) + day * nights);
  if (from || to) {
    const gap = (Date.parse(to) - Date.parse(from)) / day;
    if (
      !from ||
      !to ||
      !validDate(from) ||
      !validDate(to) ||
      from < today ||
      gap < nights ||
      gap > 90
    )
      throw Error(
        "Choose future dates within 90 days of each other that fit your stay.",
      );
    return { from, to, nights };
  }
  return stay != null ? { nights } : {};
}

export function interpret(
  text: string,
  today: string,
  currentNights: number,
  currency: string,
  ai: Extraction = {},
) {
  const issues: string[] = [];
  const patch: {
    code?: string;
    people?: number;
    budget?: number;
    budgetCurrency?: string;
    nights?: number;
    from?: string;
    to?: string;
  } = {};
  let input = normalize(text).replace(/\b[a-z]+\b/g, (w) =>
    words.includes(w) ? String(words.indexOf(w)) : w,
  );
  if (/\b(kids?|children|child|baby|infants?)\b/.test(input))
    issues.push("Only adult travellers are supported.");
  if (/\b(live|real.time|bookable) (fares?|prices?|flights?)\b/.test(input))
    issues.push("Search uses estimated prices only.");
  const count = input.match(
    /\b(\d+)\s*(?:adults?|people|travell?ers?|persons?)\b|\b(?:party of|for) (\d+)\b(?!\s*(?:days?|weeks?|nights?|cad|usd|eur|gbp|k)\b)/,
  );
  const people = count
    ? Number(count[1] ?? count[2])
    : /\b(solo|alone|by myself)\b/.test(input)
      ? 1
      : /\b(couple|both of us|my (?:partner|wife|husband) and i|me and my (?:partner|wife|husband))\b/.test(
            input,
          )
        ? 2
        : ai.people;
  if (people != null) {
    if (people < 1 || people > 12) issues.push("Choose 1–12 adults.");
    else patch.people = people;
  }
  const amounts = [
    ...input.matchAll(
      /(?:(\b(?:cad|usd|eur|gbp)\s*\$?|[$€£])\s*)?(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|thousand)?\s*(cad|usd|eur|gbp|dollars?|euros?|pounds?)?\b/g,
    ),
  ].filter(
    (m) =>
      m[1] ||
      m[3] ||
      m[4] ||
      /(?:under|budget(?: of)?|less than|max|up to)\s*$/.test(
        input.slice(0, m.index),
      ),
  );
  if (amounts.length > 1) issues.push("Give one maximum budget.");
  if (amounts.length === 1) {
    const [whole, prefix, value, scale, suffix] = amounts[0];
    const code = (suffix || prefix || "")
      .trim()
      .replace(/\s*\$$/, "")
      .toUpperCase();
    const unit =
      code === "€" || code.startsWith("EURO")
        ? "EUR"
        : code === "£" || code.startsWith("POUND")
          ? "GBP"
          : !code || code.startsWith("DOLLAR")
            ? currency
            : code;
    const total =
      /\b(total|combined|altogether|between us|for both|for the group)\b/.test(
        input,
      );
    const per = /\b(each|per (person|adult|travell?er)|pp)\b/.test(input);
    const budget = Number(value.replaceAll(",", "")) * (scale ? 1000 : 1);
    if (
      /[-−]\s*$/.test(input.slice(0, amounts[0].index)) ||
      /^[,.]\d/.test(input.slice(amounts[0].index + whole.length))
    )
      issues.push("Check the budget amount.");
    else if (total && (!people || per))
      issues.push(
        "For a total budget, specify how many adults are sharing it.",
      );
    else if (!per && !total && people && people > 1)
      issues.push("Is that budget per person or total? Add “each” or “total”.");
    else if (
      !Number.isFinite(budget) ||
      budget < 1 ||
      budget > 1000000 ||
      !["CAD", "USD", "EUR", "GBP"].includes(unit)
    )
      issues.push("Check the amount and currency.");
    else {
      patch.budget = total ? budget / people : budget;
      patch.budgetCurrency = unit;
    }
    input = input.replace(whole, " ");
  } else if (
    !amounts.length &&
    /[$€£]|\b(budget|usd|eur|cad|gbp)\b/.test(input)
  )
    issues.push("Enter a budget such as USD 1k per person.");
  const duration = input.match(
    /(?<!\bin )\b(\d+|a)[ -]*(nights?|days?|weeks?)\b/,
  );
  const n = duration?.[1] === "a" ? 1 : Number(duration?.[1]);
  const stay = duration
    ? duration[2].startsWith("week")
      ? n * 7
      : duration[2].startsWith("day")
        ? n - 1
        : n
    : ai.nights;
  if (duration) input = input.replace(duration[0], " ");
  const explicitDates = input.match(/\b\d{4}-\d{2}-\d{2}\b/g) ?? [];
  if (explicitDates.some((d) => !validDate(d)))
    issues.push("Check the calendar dates.");
  try {
    Object.assign(patch, dates(input, today, ai, stay, currentNights));
  } catch (e) {
    issues.push((e as Error).message);
  }
  const departure = input.match(
    /\b(?:from|leaving|departing|out of)\s+([a-z].*)/,
  );
  if (
    departure &&
    !/^(?:next |this |today|tomorrow|jan(?:uary)?\b|feb(?:ruary)?\b|mar(?:ch)?\b|apr(?:il)?\b|may\b|jun(?:e)?\b|jul(?:y)?\b|aug(?:ust)?\b|sep(?:tember)?\b|oct(?:ober)?\b|nov(?:ember)?\b|dec(?:ember)?\b)/.test(
      departure[1],
    )
  ) {
    const tail = departure[1];
    const matches = (s: string) =>
      tail.startsWith(s) && !/[a-z]/.test(tail.charAt(s.length));
    const city = origins.find((a) => matches(a.city))?.city;
    const token = city || tail.split(/[^a-z]/)[0];
    patch.code = airport(token);
    if (!patch.code)
      issues.push(
        "Use a unique departure city or its three-letter airport code.",
      );
  } else if (ai.origin) {
    patch.code = airport(ai.origin);
    if (!patch.code) issues.push("Check your departure airport.");
  }
  if (!patch.from && /\b(summer|spring|fall|autumn|winter)\b/.test(input))
    issues.push("Which month would you like to travel in?");
  const local = classify(text);
  const exclude = [...new Set([...local.exclude, ...(ai.exclude ?? [])])];
  const include = [
    ...new Set(ai.include?.length ? ai.include : local.include),
  ].filter((t) => !exclude.includes(t));
  const destination = destinationIn(input) ?? ai.destination?.trim();
  if (
    !issues.length &&
    !Object.keys(patch).length &&
    !include.length &&
    !exclude.length &&
    !destination
  )
    issues.push("Try a departure city, travel dates, budget or interest.");
  return { patch, include, exclude, destination, issues };
}
