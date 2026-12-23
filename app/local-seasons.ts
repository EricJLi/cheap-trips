import normals from "./normals.json" with { type: "json" };
import catalog from "./catalog.json" with { type: "json" };

// Optional local stops, independent of the climate-based timing advice.
const stops: Record<string, string> = {
  LIS: "the tiled façades of Alfama",
  YVR: "Granville Island Public Market",
  YUL: "Jean-Talon Market",
  BOS: "the Freedom Trail",
  LAX: "Grand Central Market",
  ORD: "the Chicago Riverwalk",
  SEA: "Pike Place Market",
  BER: "Museum Island",
  SIN: "the hawker stalls of Chinatown",
  YOW: "ByWard Market",
  YYC: "the Bow River pathway",
  DFW: "the Dallas Arts District",
  ATL: "the Atlanta BeltLine",
  DUB: "the arcades of George’s Street",
  CPH: "the canals of Christianshavn",
  IST: "the spice stalls of Eminönü",
  HKG: "the Star Ferry waterfront",
  ICN: "the lanes of Bukchon",
  MUC: "Viktualienmarkt",
  MIL: "the Navigli canals",
  MXP: "the Navigli canals",
  LIN: "the Navigli canals",
  NAP: "Spaccanapoli",
  ZRH: "the Limmat riverfront",
  VIE: "Naschmarkt",
  BUD: "the Danube promenade",
  WAW: "the Royal Route",
  HEL: "the harbour market",
  OSL: "the Oslo Opera House waterfront",
  ARN: "the lanes of Gamla Stan",
  MEL: "Queen Victoria Market",
  AKL: "the Viaduct Harbour waterfront",
  CPT: "the V&A Waterfront",
  EZE: "San Telmo Market",
  GRU: "the stalls of Mercado Municipal",
  LIM: "the Miraflores clifftop promenade",
  BOG: "the streets of La Candelaria",
  SCL: "Barrio Lastarria",
  HNL: "the Kakaʻako murals",
  LAS: "the Arts District",
  MSY: "the French Market",
  DEN: "the Union Station neighbourhood",
  SAN: "Balboa Park",
  PHL: "Reading Terminal Market",
  PDX: "the Pearl District",
  AUS: "South Congress",
  SJU: "the streets of Old San Juan",
  HKT: "Phuket Old Town",
  KUL: "Central Market",
  SGN: "Bến Thành Market",
  HAN: "the Old Quarter",
  TPE: "Dihua Street",
  PEK: "the hutongs around Shichahai",
  PVG: "the Bund",
  BOM: "the lanes of Kala Ghoda",
  RAK: "the souks of the medina",
  CAI: "Khan el-Khalili",
  NRT: "the lanes of Naritasan Omotesando",
};
const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
export function localMonth(code: string, m: number) {
  const row: number[] = normals[code];
  const latitude = (Number(catalog[code][2]) * Math.PI) / 180;
  // Approximate solar declination at mid-month, including polar day/night.
  const declination =
    (-23.44 * Math.cos((2 * Math.PI * (m + 0.8)) / 12) * Math.PI) / 180;
  const light =
    (24 *
      Math.acos(
        Math.max(-1, Math.min(1, -Math.tan(latitude) * Math.tan(declination))),
      )) /
    Math.PI;
  return { high: row[m], low: row[m + 12], rain: row[m + 24], light, m };
}

export function localGuides(code: string) {
  if (!normals[code]) return [];
  const city = catalog[code][0];
  return [11, 2, 5, 8].map((start, i) => {
    const period = [0, 1, 2].map((offset) =>
      localMonth(code, (start + offset) % 12),
    );
    const dry = period.reduce((a, b) => (a.rain <= b.rain ? a : b));
    const bright = period.reduce((a, b) => (a.light >= b.light ? a : b));
    const warm = period.reduce((a, b) => (a.high >= b.high ? a : b));
    const cold = warm.high < 9;
    const hot = dry.high >= 30;
    const wet = dry.rain >= 100;
    const [title, idea] = [
      cold
        ? [
            "A short midday heritage walk",
            "Look for a historic district with an indoor stop nearby and check for icy paths.",
          ]
        : hot
          ? [
              "Breakfast market at first light",
              "Start with local breakfast stalls before the heat builds and save indoor exhibits for midday.",
            ]
          : [
              "A neighbourhood tasting walk",
              "Pick a morning market and ask vendors which fruit or preserves are in season.",
            ],
      wet
        ? [
            "Gardens between showers",
            "Look for a botanical garden with a covered conservatory and check the rain radar before leaving.",
          ]
        : cold
          ? [
              "Cold-weather photography",
              "Try a brief photo walk around noon when the sun is highest.",
            ]
          : [
              "A park with a local guide",
              "Check for a guided nature walk and ask which plants are flowering during your stay.",
            ],
      cold
        ? [
            "Crafts and café stops",
            "Pair a local craft workshop with a short walk to a bakery during daylight.",
          ]
        : hot
          ? [
              "A sunset food walk",
              "Look for evening food stalls and plan a shaded route while the streets cool down.",
            ]
          : [
              "An afternoon on foot",
              "Trace a walking route between public art and a local viewpoint before sunset.",
            ],
      wet
        ? [
            "A rainy-day food tour",
            "Look for a covered food hall or a cooking class featuring regional produce.",
          ]
        : cold
          ? [
              "Local history indoors",
              "Visit a history collection, then try a regional hot dish at a nearby café.",
            ]
          : [
              "A market-to-table afternoon",
              "Ask a market vendor about the local harvest and look for the same ingredients on a lunch menu.",
            ],
    ][i];
    const best = cold ? warm : dry;
    const stop = stops[code];
    const reason = cold
      ? "among the warmer months"
      : wet
        ? "among the less rainy months"
        : "among the driest months";
    return (
      (stop && !cold && !wet
        ? [
            "Morning near ",
            "A walk near ",
            "Evening near ",
            "An afternoon near ",
          ][i] + stop
        : title) +
      ". " +
      idea +
      (stop && (cold || wet)
        ? " If conditions allow, add a stop near " + stop + "."
        : "") +
      " In " +
      city +
      ", " +
      months[best.m] +
      " is " +
      reason +
      " of this period. " +
      months[bright.m] +
      " offers about " +
      Math.round(bright.light) +
      " hours of daylight around midmonth."
    );
  });
}
