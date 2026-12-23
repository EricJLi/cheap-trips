import sites from "./seasonal-places.json";
import { features, localGuides } from "./local-seasons";
// Local travel windows in calendar order starting in December.
// The first sentence doubles as a short card heading.
export const windows = ["Dec–Feb", "Mar–May", "Jun–Aug", "Sep–Nov"];
const guides: Record<string, [string, string, string, string]> = {
  OPO: [
    "Camellias in Porto. Look for winter blooms in the gardens of the Palácio de Cristal, then warm up with caldo verde.",
    "Spring on the Douro. Ride the train to Pinhão to see the first green shoots on the terraced slopes. Sit on the river side after Mosteirô.",
    "Sardines and São João. Follow the smell of charcoal grills through Fontainhas. The biggest street party takes place on the night of June 23.",
    "Douro grape harvest. In September, ask a quinta near Pinhão about grape picking or foot treading. Later in autumn, look for gold and russet vines.",
  ],
  ENI: [
    "Bacuit Bay by kayak. Ask about wind conditions and reserve a Big Lagoon entry slot before choosing your boat tour.",
    "Dry-season reef mornings. Start early for clearer water around Shimizu Island. Check which snorkelling stops are open before paying.",
    "Monsoon days in El Nido. Watch storm clouds roll across Bacuit Bay from a sheltered café in Corong-Corong. Boat trips can be suspended.",
    "Changing winds on Palawan. Leave a spare day for a lagoon tour as rains ease towards November. Try grilled squid in town on shore days.",
  ],
  MEX: [
    "Monarch butterfly forests. On a sunny day, take a guided trip to Piedra Herrada near Valle de Bravo. Bring layers for the high-altitude walk.",
    "Jacarandas in bloom. Walk Paseo de la Reforma in March or April for purple canopies, then stop for a mango with lime and chile.",
    "Rainy-season market finds. Look for huitlacoche and squash blossom quesadillas at Mercado de Coyoacán before afternoon showers.",
    "Marigolds and pan de muerto. Around late October and early November, visit public ofrendas at the UNAM festival. Leave family altars undisturbed.",
  ],
  KBV: [
    "Longtails to Railay. Take an early boat from Ao Nang to Phra Nang Beach during the drier months. Check tide times for the walk beneath the cliffs.",
    "Songkran by the sea. Around mid-April, join the water celebrations in Ao Nang. Keep a dry bag handy and save cliff walks for cooler mornings.",
    "Monsoon forest walks. Look for lush foliage on the Emerald Pool trail. Check park closures and avoid rough coastal water.",
    "Andaman season returns. As seas settle towards November, ask local operators about Hong Island access. Keep plans flexible through October.",
  ],
  ATH: [
    "Winter citrus in Athens. Look for mandarins at a neighbourhood laiki market and stop for hot salepi on a cool evening in Monastiraki.",
    "Wildflowers on Philopappos Hill. Walk from the Pnyx towards the monument for poppies and Acropolis views before the summer heat.",
    "Open-air cinema nights. Catch a subtitled screening at a summer cinema in Thissio after sunset. Check the language before buying tickets.",
    "The first olive oil. Ask for fresh agourelaio on bread at a taverna in late autumn, when early harvest oils reach the table.",
  ],
  PSA: [
    "Manarola’s hillside nativity. From December into January, check evening illumination dates and the last train back before heading uphill.",
    "Lemon terraces in Monterosso. Look for the May lemon festival, when local growers sell marmalade and lemon cake in the old town.",
    "Swims off Monterosso. Take the first train to Fegina for a cooler swim. Bring water for the exposed climb to Vernazza.",
    "Grapes above the Ligurian Sea. Join a vineyard walk near Riomaggiore in September to see how growers work the steep terraces. Check trail conditions after rain.",
  ],
  JTR: [
    "Quiet caldera mornings. Walk the paved lanes between Fira and Firostefani on a clear day. Many coastal tavernas close for winter.",
    "Wild herbs along the rim. Walk part of the Fira–Oia trail while the hills are green. Look for spring flowers around Skaros Rock.",
    "Basket vines and Assyrtiko. Visit a vineyard near Pyrgos to see vines woven low against the meltemi winds. Harvest can start in August.",
    "Late swims at Perissa. The black sand stays warm into September. Try sun-dried local tomatoes at a village taverna after the beach.",
  ],
  CDG: [
    "Galette des rois season. In January, compare almond-filled kings’ cakes at bakeries along Rue des Martyrs. Watch for the little ceramic fève.",
    "Blossoms in the Jardin des Plantes. Look for flowering cherries in April, then walk to the Seine for a picnic on the quays.",
    "Music on the Seine. June 21 brings free Fête de la Musique performances. Later in summer, look for outdoor dancing at Jardin Tino Rossi.",
    "Montmartre wine harvest. Check October dates for the vendanges festival around Clos Montmartre. Walk the quieter north slope early.",
  ],
  LHR: [
    "Winter lights in the West End. Walk from Carnaby Street to Regent Street in December. In February, look for snowdrops at Chelsea Physic Garden.",
    "Bluebells near London. Visit the woodland at Kew in late April or early May. Stay on the paths to protect the bulbs.",
    "Roses in Regent’s Park. June brings peak colour to Queen Mary’s Gardens. Pair an evening walk with a show at the open-air theatre.",
    "Autumn at Richmond Park. Watch the deer rut from at least 50 metres away in early autumn, then explore the turning leaves of Isabella Plantation.",
  ],
  MAD: [
    "Chocolate con churros. Warm up near San Ginés after a walk through Plaza Mayor. In December, browse the square’s nativity stalls.",
    "San Isidro on the meadow. Around May 15, head to Pradera de San Isidro for chotis dancing and ring-shaped rosquillas.",
    "August verbenas. Follow the lanterns through La Latina around the Virgen de la Paloma festivities. Arrive after the daytime heat fades.",
    "Retiro in gold. Walk around the lake in late October or November, then look for roasted chestnut stands near the park gates.",
  ],
  BCN: [
    "Calçot season. Book a Catalan calçotada in late winter. Peel the charred spring onions and dip them in salvitxada.",
    "Books and roses. On April 23, Sant Jordi fills Passeig de Gràcia with book stalls and flower sellers. Go early for quieter browsing.",
    "Gràcia’s decorated streets. In mid-August, neighbours transform entire streets for Festa Major. Visit by day for details and after dark for music.",
    "Giants at La Mercè. Check the late September programme for giant puppet parades and human towers around Plaça de Sant Jaume.",
  ],
  PRG: [
    "Hot punch in the old town. December markets cluster around Old Town Square. For a smaller neighbourhood market try Náměstí Míru.",
    "Petřín’s flowering orchards. Walk uphill from Újezd in April for blossom-framed views of the red rooftops. Pack a picnic for the slope.",
    "Vltava evenings. Head to Náplavka for riverside music and sunset views. Check the Saturday farmers’ market for local berries.",
    "New wine in Vinohrady. September wine celebrations bring burčák, a sweet fermenting grape drink, to the district around Jiřího z Poděbrad.",
  ],
  HND: [
    "Plum blossoms at Yushima Tenjin. In February, look for fragrant white and pink flowers around the shrine. They usually precede cherry blossoms by weeks.",
    "Hanami by the river. Follow the blossom forecast for late March or early April. Walk the Meguro River before breakfast to avoid peak crowds.",
    "Fireworks over the Sumida. Check the July festival schedule and viewing restrictions near Asakusa. Leave extra time for crowded trains.",
    "Golden ginkgo avenue. In November, walk the tree-lined approach at Meiji Jingu Gaien and try hot roasted sweet potatoes from a street vendor.",
  ],
  KIX: [
    "Winter tofu in Kyoto. After a chilly walk through Nanzen-ji, try yudofu, tofu gently simmered in broth, at a nearby specialist restaurant.",
    "Petals on the canal. Visit the Philosopher’s Path around late March or early April. Start near Ginkaku-ji early in the morning.",
    "Gion Matsuri evenings. In July, walk among lantern-lit floats before the processions. Check which streets are pedestrianised on your dates.",
    "Maples at Tōfuku-ji. In late November, look down into the red canopy from the covered bridge. Book ahead for special evening garden openings.",
  ],
  BKK: [
    "Cooler canal mornings. Visit Khlong Lat Mayom floating market on a weekend before noon for grilled river prawns and a canal ride.",
    "Mango sticky rice season. Look for ripe nam dok mai mangoes near the Or Tor Kor market. April also brings Songkran water celebrations.",
    "Rambutan and mangosteen. Try a mixed bag of rainy-season fruit from a neighbourhood market. Keep afternoons flexible for downpours.",
    "Lights on the Chao Phraya. Check the lunar date of Loy Krathong, often in November. Watch from a public riverside park without adding waste to the river.",
  ],
  DXB: [
    "Flamingos at Ras Al Khor. Cooler months bring migratory birds to the lagoons. Check which viewing hides are open before travelling.",
    "Evenings in Al Fahidi. Explore wind towers and shaded courtyards before taking a sunset abra across the creek as days get warmer.",
    "Fresh dates in Deira. Ask fruit sellers for soft rutab during the summer harvest. Keep outdoor visits brief in extreme heat.",
    "Desert walking season. As temperatures drop in November, join a guided early walk in the dunes near Al Marmoom and look for gazelles.",
  ],
  JFK: [
    "Skating in Bryant Park. Reserve a winter session surrounded by Midtown towers. Admission is usually free if you bring your own skates.",
    "Brooklyn cherry season. Check the Brooklyn Botanic Garden bloom tracker in April. Different varieties flower weeks apart along the esplanade.",
    "Free concerts in the parks. Check the SummerStage calendar for shows across the boroughs. Arrive early for free performances in Central Park.",
    "Autumn in the Ramble. In late October or early November, cross Bow Bridge for reflections of the changing canopy in Central Park’s lake.",
  ],
  SFO: [
    "Winter birding at Crissy Field. Watch for visiting ducks in the tidal marsh, then warm up with sourdough near the Presidio.",
    "Wildflowers above the Pacific. Walk the coastal trail at Lands End in spring for lupines and poppies. Stick to marked paths along the cliffs.",
    "Fog over the Golden Gate. Look for evening fog pouring through the strait from Crissy Field. Bring a windproof layer even in July.",
    "Clearer days on the bay. September and October often bring less fog. Take the ferry to Sausalito for a skyline view on the return crossing.",
  ],
  MIA: [
    "Stone crab on South Beach. Try chilled claws with mustard sauce during Florida’s winter fishing season, then walk South Pointe Pier.",
    "Bird migration at Cape Florida. Head to Key Biscayne early in April for migrating warblers and a walk near the lighthouse.",
    "Mango season in Coral Gables. Check Fairchild Garden’s summer calendar for mango tastings. Plan outdoor visits before afternoon storms.",
    "Miami’s book fair. In November, look for Spanish and English readings downtown. Check tropical weather advisories during autumn.",
  ],
  YYZ: [
    "Skating under the Gardiner. Reserve a winter skate at The Bentway, where the trail winds between the expressway pillars. Check ice conditions.",
    "High Park cherry blossoms. Check the city bloom update around late April and early May. Take the subway and walk down towards Grenadier Pond.",
    "Island picnics and skyline views. Take an early ferry to Ward’s Island and walk the boardwalk. Stay for the long summer twilight across the harbour.",
    "Festival screenings and ravines. Try a public TIFF screening in September. In October, follow the fall colours through the Don Valley.",
  ],
  SYD: [
    "Rock pools at sunrise. Start a summer morning at Bronte Baths before the heat builds. Follow posted closures when swells wash over the pool.",
    "Autumn light on the harbour. Take a late afternoon ferry to Manly as daylight shortens. Late May sometimes brings the first Vivid light installations.",
    "Humpbacks off South Head. Watch for northbound whales from the clifftop path near Hornby Lighthouse in June or July. Bring binoculars.",
    "Jacarandas around the harbour. Look for purple blooms in Kirribilli in late October and November. Take the ferry back from Milsons Point.",
  ],
  GIG: [
    "Carnival street music. Check the annual bloco calendar for rehearsal days and parades in Santa Teresa. Carnival can fall in February or March.",
    "Quieter days at Arpoador. After the summer crowds thin, walk from Ipanema to the rocky point to watch the sun set towards Dois Irmãos.",
    "Festa Junina in Rio. Look for June and July neighbourhood fairs with quadrilha dancing, corn cake and warm spiced drinks.",
    "Spring in Jardim Botânico. Look for flowering orchids and new growth beneath the royal palms. Visit early before the wetter summer weather returns.",
  ],
  AMS: [
    "Light art along the canals. Check the winter light festival route in December or January. Walk the canals after dark for reflections from the bridges.",
    "Tulips around Lisse. Check the bloom reports before heading to the bulb fields in April. Follow public cycle paths and stay out of planted rows.",
    "Long evenings on the IJ. Take the ferry to NDSM for sunset over the former shipyards. In June look for the first Hollandse Nieuwe herring.",
    "Canal houses and autumn leaves. Walk the Brouwersgracht in October. As winter approaches, bakeries start selling spiced gevulde speculaas.",
  ],
  VCE: [
    "Carnival masks in Cannaregio. Check Carnival dates before booking. Visit a papier-mâché workshop to learn how local mask makers layer and paint a design.",
    "Lagoon artichokes. Look for the first small violet artichokes from Sant’Erasmo in April or May. Ask for castraure at the Rialto market.",
    "Redentore on the water. In July, check the programme for fireworks and the temporary bridge to Giudecca. Viewing areas may need reservations.",
    "Soft-shell crabs in the lagoon. Ask about autumn moeche at a seafood trattoria. Check tide forecasts before crossing low squares in November.",
  ],
  FCO: [
    "Roman artichokes. Try crisp carciofi alla giudia in the Jewish Quarter in late winter, then compare them with the herb-braised Roman version.",
    "Roses above the Circus Maximus. Check the city rose garden’s spring opening dates on the Aventine, usually around late April and May.",
    "Grattachecca by the Tiber. After sunset, find a riverside kiosk shaving ice by hand and topping it with fruit and sour cherry syrup.",
    "New olive oil from Lazio. Look for freshly pressed oil on bruschetta at autumn food fairs in the Sabine hills, especially in November.",
  ],
  DEL: [
    "Cool mornings at the Taj Mahal. Winter fog can hide the dome at sunrise. Leave room for a later visit and remember the Friday closure.",
    "Holi colours near Agra. Check the lunar festival dates in nearby Mathura and Vrindavan. Choose a small organised celebration if you prefer lighter crowds.",
    "Monsoon gardens at Mehtab Bagh. After the rains arrive, look across the Yamuna towards the Taj from the green garden. Check for high water and avoid midday heat.",
    "Diwali sweets in Agra. Around the autumn festival, look for gift boxes of translucent ash gourd petha in Kinari Bazaar. Check local air quality before long walks.",
  ],
  KEF: [
    "Aurora beyond the city lights. Check cloud cover and road conditions before a guided night trip. Keep several evenings open because sightings are unpredictable.",
    "Puffins in Faxaflói Bay. From late April or May, look for boat trips from the Old Harbour to nesting islands. Bring warm layers for the crossing.",
    "Midnight light at Grótta. Walk the Seltjarnarnes waterfront near the June solstice for hours of sunset colours. Respect nesting-season closures.",
    "Réttir and autumn skies. September brings sheep roundups in the countryside. Look for a public gathering near the capital and follow farmers’ directions.",
  ],
  MRU: [
    "Lychees and summer rains. Look for fresh lychees at the market in December. Check cyclone bulletins before planning a lagoon excursion.",
    "Morning light on Le Morne. As summer humidity eases towards May, take a guided climb to learn about the mountain’s history. Avoid wet rock after rain.",
    "Trade winds on the lagoon. July and August often bring steady winds. Book a beginner kitesurf lesson in sheltered water away from the reef break.",
    "Whales off the west coast. In early spring, look for migrating humpbacks from shore near the southwest coast. September is a better bet than November, though sightings vary.",
  ],
  PUJ: [
    "Humpbacks in Samaná Bay. From mid-January into March, consider a full-day trip north to a licensed whale-watching boat. Allow for a long road transfer.",
    "Spring at Hoyo Azul. Choose a morning visit to the limestone sinkhole before the wetter months. Check park admission before budgeting for the outing.",
    "Mangoes and shaded lagoons. Try ripe Dominican mangoes at a fruit stall, then walk the forest paths at Ojos Indígenas before afternoon showers.",
    "Fall baseball in La Romana. From October, check the Toros del Este home schedule for a Dominican winter league game. Arrange the return ride in advance.",
  ],
  CUN: [
    "Sailfish season off Isla Mujeres. In winter, seabirds sometimes reveal schools of baitfish offshore. Ask a local wildlife operator about sea conditions before booking.",
    "Equinox shadows at Chichén Itzá. Around the March equinox, afternoon light can trace a serpent on El Castillo. Expect crowds and a long day trip from Cancún.",
    "Whale sharks offshore. In summer, licensed boats visit feeding grounds north of Isla Mujeres. Check current access rules and keep your distance from the animals.",
    "Día de Muertos in the Yucatán. Around late October and early November, look for Hanal Pixán displays in Cancún and try the traditional baked tamal called pib.",
  ],
};
export type Visit = { code: string; start: number; end: number };
function season(time: number) {
  return Math.floor(((new Date(time).getUTCMonth() + 1) % 12) / 3);
}
export function experiences(trip: Visit) {
  const first = season(trip.start),
    last = season(trip.end);
  return (guides[trip.code] ?? localGuides(trip.code))
    .map((text, index) => {
      const delimiter = guides[trip.code] ? ". " : "\n";
      const split = text.indexOf(delimiter);
      const site = features[trip.code] ? null : sites[trip.code]?.[index];
      return {
        period: windows[index],
        title: text.slice(0, split),
        body: text.slice(split + delimiter.length),
        site,
        active: index === first || index === last,
        index,
      };
    })
    .sort((a, b) => ((a.index - first + 4) % 4) - ((b.index - first + 4) % 4));
}
