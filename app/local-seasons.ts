import normals from "./normals.json" with { type: "json" };
import catalog from "./catalog.json" with { type: "json" };

import sights from "./seasonal-places.json" with { type: "json" };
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

// Calendar quarters start in December. Local seasons below start with winter.
export const features: Record<string, string[]> = {
  LIS: [
    "Winter waves at Belém. Take the riverside tram out to Belém and watch the Tagus from the promenade on a calm day. Warm up with a custard tart dusted with cinnamon.",
    "Jacarandas in the city centre. Look for purple blossoms around Largo do Carmo in late spring. The exact flowering week depends on the weather.",
    "Sardine grills in Alfama. June festivities bring charcoal grills to the streets. Later in summer, ask a neighbourhood tasca for grilled sardines with roasted peppers.",
    "Roasted chestnuts in the Baixa. Look for street braziers as November approaches and try a paper cone of castanhas around São Martinho.",
  ],
  YVR: [
    "Bald eagles along the Squamish. On a clear winter day, check road conditions north to Brackendale and bring binoculars for the salmon run.",
    "Cherry blossoms in Queen Elizabeth Park. Check Vancouver’s blossom map for trees in bloom, then follow the quarry garden paths.",
    "Outdoor theatre at Vanier Park. Check the Bard on the Beach schedule and arrive early for a picnic facing English Bay.",
    "Salmon at the fish ladder. Check the Capilano River Hatchery run updates before visiting the underwater viewing windows.",
  ],
  YUL: [
    "Sledding on Mount Royal. Check snow conditions at Beaver Lake and rent a tube when the designated lanes open.",
    "Maple season outside Montréal. Reserve a cabane à sucre lunch during the spring thaw and look for maple taffy poured onto snow.",
    "Picnics by the Lachine Canal. Rent a bike near Atwater Market and pick up Québec strawberries for a stop by the locks.",
    "Lanterns after sunset. Look for autumn Gardens of Light dates at the botanical garden and book a timed entry if available.",
  ],
  MEL: [
    "A swim at St Kilda. Check water quality and lifeguard patrols before a morning dip, then try the cake shops on Acland Street.",
    "Autumn colour at the gardens. Walk around the Royal Botanic Gardens’ Ornamental Lake to find deciduous trees turning among the evergreens.",
    "Winter football at the MCG. Check the Australian rules fixture and take the tram to Richmond for a pre-match pie.",
    "Wildflowers in the grasslands. Look for spring ranger walks at Woodlands Historic Park and stay on marked tracks.",
  ],
  SIN: [
    "Migrating birds at Sungei Buloh. Check the tide tables and watch the mudflats for wintering shorebirds from a hide.",
    "Orchid spotting between showers. Visit the National Orchid Garden early and duck under cover when inter-monsoon storms roll in.",
    "Durian tasting in Geylang. Ask a fruit stall which varieties have arrived from Malaysia and agree on a weight and price before opening one.",
    "Lantern walks in Chinatown. Check this year’s Mid-Autumn dates for lantern displays and compare different mooncake fillings at a bakery.",
  ],
  YOW: [
    "Skating the Rideau Canal. Check the National Capital Commission’s daily ice report before renting skates. Only use open sections.",
    "Tulip beds at Commissioners Park. Follow the May bloom reports around Dow’s Lake and start early for quieter paths.",
    "Paddling on Dow’s Lake. Check the rental dock hours and paddle toward the arboretum on a calm morning.",
    "Fall colour above the river. Check Gatineau Park’s fall shuttle dates for a trip to the Champlain Lookout.",
  ],
};

const prompts: Record<string, string[]> = {
  history: [
    "Find an object that shows how people once kept warm or stored food through winter.",
    "Look for an old street map and retrace one short section outside.",
    "Take a break from the afternoon heat and see how summer work shaped the area.",
    "Look for tools used in local trades and ask which ones followed the harvest calendar.",
  ],
  art: [
    "Look for a winter landscape and compare its palette with the light outside.",
    "Pick a painting of a garden and try a quick botanical sketch afterwards.",
    "Spend the brightest part of the day looking for local landscapes in the collection.",
    "Choose three warm colours from the collection and try to find them on the streets outside.",
  ],
  architecture: [
    "Look for low light on the façade around midday and study the carving from a public path.",
    "Sketch a doorway or arch framed by new growth.",
    "Visit early for softer light and trace the repeating patterns in the exterior.",
    "Photograph shadows across the stonework as the afternoon light drops.",
  ],
  fort: [
    "Trace the outline from a sheltered spot and look for the oldest surviving entrance.",
    "Look for early growth along the walls and compare construction styles from outside.",
    "Start early and follow a public route around the outer walls before the hottest hours.",
    "Try a late-afternoon architectural photo walk and look for repairs from different eras.",
  ],
  park: [
    "Try a midday bird count and look for tracks on open paths.",
    "Follow a short loop and note which trees leaf out first.",
    "Pack a picnic and find a shady spot for an outdoor sketch session.",
    "Collect a photo series of seed heads and changing leaves along a single path.",
  ],
  garden: [
    "Compare evergreen shapes and bark textures on a short midday circuit.",
    "Look for a flowering calendar and try to identify the first three blooms you see.",
    "Visit early to watch pollinators before the midday heat.",
    "Look for ripening fruit, seed pods and late flowers on a slow circuit.",
  ],
  wild: [
    "Take binoculars and scan sheltered areas for wintering birds.",
    "Listen for territorial calls from designated paths.",
    "Try a dawn wildlife count before the day heats up.",
    "Check regional migration reports and watch for flocks gathering.",
  ],
  sea: [
    "Watch the winter light from a safe public viewpoint.",
    "Try shoreline photography on a calm morning.",
    "Pack breakfast for a shoreline picnic before the heat builds.",
    "Look for birds feeding along the water from a distance.",
  ],
  water: [
    "Try a short photo outing in the low midday light.",
    "Look for changing reflections and early bird activity.",
    "Follow the public paths as the evening cools.",
    "Time a short walk for the last hour of daylight.",
  ],
  food: [
    "Ask which ingredients locals use in cold-weather dishes.",
    "Look for fresh herbs and ask which varieties have just arrived.",
    "Try a tasting of local fruit or a regional cold drink.",
    "Ask about preserved goods and how the latest harvest is used.",
  ],
  square: [
    "Take a short architectural photo walk while the sun is highest.",
    "Sketch the streetscape from a public bench.",
    "Wait for a cooler evening to explore the surrounding lanes.",
    "Trace the changing shadows around the façades before dusk.",
  ],
  stage: [
    "Check the winter programme for a matinee.",
    "Look for a spring recital or daytime tour.",
    "Check for summer performances and book an evening seat.",
    "Look up the autumn programme and try a local composer.",
  ],
  view: [
    "Check visibility and access before a short midday visit.",
    "Pick a clear morning to photograph the landscape.",
    "Plan around the long light and confirm a return route before dark.",
    "Watch the afternoon light change across the landscape.",
  ],
};
const dishes: Record<string, string> = {
  BR: "pão de queijo",
  KZ: "baursak",
  RU: "pelmeni",
  CN: "jiǎozi",
  AU: "a meat pie",
  FR: "a seasonal fruit tart",
  SA: "kabsa",
  EG: "koshari",
  DZ: "couscous",
  IR: "ash reshteh",
  IN: "a regional thali",
  AR: "empanadas",
  MX: "tamales",
  MA: "a seasonal tagine",
  CL: "pastel de choclo",
  ID: "nasi goreng",
  VN: "bánh mì",
  TH: "som tam",
  PK: "biryani",
  TR: "gözleme",
  PH: "pancit",
  NZ: "a savoury pie",
  US: "a local diner special",
  CA: "a butter tart",
  JP: "seasonal wagashi",
  NO: "brunost",
  PE: "causa",
  NG: "jollof rice",
  CO: "arepas",
  ES: "tortilla española",
  DE: "a regional rye loaf",
  IT: "fresh pasta",
  ZA: "a braai",
  GR: "a savoury filo pie",
  KH: "fish amok",
  ET: "injera",
  PT: "pastéis de nata",
  CU: "moros y cristianos",
};
const alternatives = [
  [
    ["Winter crafts", "Look for a hands-on workshop in weaving or ceramics."],
    ["A warming lunch", "Ask a cook about regional comfort food and look for "],
    [
      "Stories by lamplight",
      "Check for a local storytelling night or an acoustic performance.",
    ],
  ],
  [
    [
      "Birdsong at first light",
      "Listen for nesting calls from a public green space without approaching nests.",
    ],
    [
      "A spring baking lesson",
      "Ask a bakery what changes with the season and look for a bread-making class.",
    ],
    [
      "A botanical sketchbook",
      "Draw the new shoots or blooms you find along a public path.",
    ],
  ],
  [
    [
      "An evening sound walk",
      "Record the shifting soundscape of a lively street as the day cools.",
    ],
    [
      "A summer tasting plate",
      "Build a picnic around ripe fruit and look for ",
    ],
    [
      "Local sport at dusk",
      "Look for a public match or community game after the hottest hours.",
    ],
  ],
  [
    [
      "Preserving the harvest",
      "Ask about a regional pickle or jam and find out what goes into it.",
    ],
    [
      "Autumn photography",
      "Try photographing long shadows and changing colours from a public path.",
    ],
    ["A harvest supper", "Ask what is in season and look for "],
  ],
];
export function localGuides(code: string) {
  if (features[code])
    return features[code].map((text) => text.replace(". ", "\n"));
  if (!normals[code]) return [];
  const [, country, lat] = catalog[code];
  const used = new Set<string>();
  const tropical = Math.abs(Number(lat)) < 23.5;
  return [11, 2, 5, 8].map((start, i) => {
    const quarter = (i + (Number(lat) < 0 ? 2 : 0)) % 4;
    const period = [0, 1, 2].map((j) => localMonth(code, (start + j) % 12));
    const dry = period.reduce((a, b) => (a.rain <= b.rain ? a : b));
    const warm = period.reduce((a, b) => (a.high >= b.high ? a : b));
    const cool = period.reduce((a, b) => (a.high <= b.high ? a : b));
    const wet = period.reduce((a, b) => (a.rain >= b.rain ? a : b));

    const stop = sights[code]?.[i];
    const heat = cool.high >= 30;
    const timing =
      warm.high < 8
        ? "Allow for about " +
          Math.round(warm.light) +
          " hours of daylight in " +
          months[warm.m] +
          " and check for ice."
        : heat
          ? "In " +
            months[cool.m] +
            ", aim for the cooler hours just after sunrise or before dusk."
          : wet.rain > dry.rain + 35
            ? months[dry.m] +
              " typically gets less precipitation than " +
              months[wet.m] +
              ". Keep outdoor plans flexible."
            : dry.rain >= 100
              ? "Even " +
                months[dry.m] +
                " tends to be wet. Leave time for a rain delay."
              : "Around mid-" +
                months[dry.m] +
                ", plan for about " +
                Math.round(dry.light) +
                " hours of daylight.";
    const variant = Math.floor(parseInt(code, 36) / 3 ** i) % 3;
    let [title, body] = alternatives[quarter][variant];
    if (body.endsWith(" ") && used.has("dish"))
      [title, body] = alternatives[quarter][0];
    if (body.endsWith(" ") && !stop) used.add("dish");
    if (body.endsWith(" "))
      body += (dishes[country] || "a dish made with local ingredients") + ".";
    if (stop) {
      const [kind, name] = stop;
      title = name;
      body = prompts[kind][quarter];
    }
    if (tropical) {
      // Select wet and dry season ideas without importing temperate winter cues.
      const rain = wet.rain >= 150;
      const ideas = rain
        ? [
            [
              "Rainy-day rhythms",
              "Look for a local percussion class or a small indoor concert.",
            ],
            [
              "Rainy-season flavours",
              "Take a cooking lesson and ask which produce thrives in the rains.",
            ],
            [
              "Textiles under cover",
              "Look for a dyeing or weaving demonstration between showers.",
            ],
            [
              "A tropical tasting",
              "Compare two local fruits that ripen during the rains.",
            ],
          ]
        : [
            [
              "Dawn bird calls",
              "Listen for birds just after sunrise from a public path.",
            ],
            [
              "A cool morning breakfast",
              "Ask a breakfast vendor about the fruit in season.",
            ],
            [
              "Evening street photography",
              "Try catching the first lights coming on after the heat subsides.",
            ],
            [
              "A spice trail",
              "Ask a vendor which herbs are dried locally and how they are used.",
            ],
          ];
      if (!stop) [title, body] = ideas[(i + parseInt(code, 36)) % 4];
      else body = prompts[stop[0]][2];
    }
    if (stop) {
      const options = prompts[stop[0]];
      if (tropical && ["history", "art", "stage", "food"].includes(stop[0])) {
        const sheltered = [
          "Check for a guided visit during the hottest hours and ask about local traditions.",
          "Look for a daytime visit between showers and ask what changes with the rains.",
          "Take a midday break here and look for a short tour led by a local.",
          "Plan an afternoon stop and ask about special programmes during your stay.",
        ];
        if (stop[0] === "stage")
          body = "Check for evening performances featuring local musicians.";
        else if (stop[0] === "food")
          body = "Ask which fruits are in season and try a local drink.";
        else body = sheltered[i];
      }
      if (used.has(body))
        body = options.find((option) => !used.has(option)) || body;
    }
    used.add(body);
    return title + "\n" + body + " " + timing;
  });
}
