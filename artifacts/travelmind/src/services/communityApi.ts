import { createAvatarUrl, createTravelPostcardUrl, type SceneKind } from "@/lib/communityPlaceholders";
import type {
  Comment,
  CreatePostInput,
  ListPostsParams,
  ListPostsResponse,
  Post,
  Profile,
  ProfileWithPosts,
  ReportContentInput,
  Topic,
  UpdatePostInput,
} from "@/types/community";

/**
 * In-memory mock data layer for TravelMind Community.
 * Nothing is written to localStorage, sessionStorage, or any remote backend.
 * Refreshing the page resets all in-memory state.
 *
 * Flip FORCE_ERROR_MODE to true (or call setCommunityApiForceError(true)) to
 * test error states, retry buttons, and optimistic rollbacks across the UI.
 */
export let FORCE_ERROR_MODE = false;

export function setCommunityApiForceError(enabled: boolean): void {
  FORCE_ERROR_MODE = enabled;
}

const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 600;

function simulateNetworkDelay(): Promise<void> {
  const ms = Math.floor(MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS));
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function assertNotForcedFailure(action: string): void {
  if (FORCE_ERROR_MODE) {
    throw new Error(`Could not ${action}. Please check your connection and try again.`);
  }
}

export const SEEDED_PROFILES: Profile[] = [
  {
    id: "user-maya",
    username: "maya_lin",
    displayName: "Maya Lin",
    avatarUrl: createAvatarUrl("ML", "#1F4F5B", "#4C9DB0"),
    bio: "Early trains, corner noodle shops, and film rolls from places where the ferry only runs twice a day.",
  },
  {
    id: "user-mateo",
    username: "mateo_walks",
    displayName: "Mateo Alvarez",
    avatarUrl: createAvatarUrl("MA", "#2A5C69", "#FFEBAF"),
    bio: "Long-distance ridge walker. Carrying one wool layer, a map folded in quarters, and too many trail snacks.",
  },
  {
    id: "user-priya",
    username: "priya_eats",
    displayName: "Priya Nair",
    avatarUrl: createAvatarUrl("PN", "#163E48", "#4C9DB0"),
    bio: "Mapping cities by morning bakeries, spice markets, and the oldest wooden counter still serving broth.",
  },
  {
    id: "user-jonas",
    username: "jonas_north",
    displayName: "Jonas Lindholm",
    avatarUrl: createAvatarUrl("JL", "#4C9DB0", "#163E48"),
    bio: "Architectural notebooks, off-season coastal buses, and quiet stone alleys before 7 AM.",
  },
  {
    id: "user-amara",
    username: "amara_solo",
    displayName: "Amara Okafor",
    avatarUrl: createAvatarUrl("AO", "#1F4F5B", "#FFEBAF"),
    bio: "Solo traveler writing honest notes on night buses, friendly guesthouses, and slow weeks in one neighborhood.",
  },
];

let activeActor: Profile | null = SEEDED_PROFILES[0];

export function setCommunityApiActor(profile: Profile | null): void {
  activeActor = profile;
}

function getActorId(): string | null {
  return activeActor?.id ?? null;
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function makeImages(
  idPrefix: string,
  scene: SceneKind,
  place: string,
  country: string,
  alts: string[],
) {
  return alts.map((altText, index) => ({
    id: `${idPrefix}-img-${index + 1}`,
    url: createTravelPostcardUrl({
      scene,
      place,
      country,
      variant: (index % 3) as 0 | 1 | 2,
    }),
    altText,
    position: index,
  }));
}

interface StoredPost {
  id: string;
  author: Profile;
  text: string;
  topic: Topic;
  placeName?: string;
  country?: string;
  images: Post["images"];
  baseLikeCount: number;
  likedByIds: Set<string>;
  savedByIds: Set<string>;
  createdAt: string;
  status: "published" | "removed";
}

interface StoredComment {
  id: string;
  postId: string;
  author: Profile;
  body: string;
  createdAt: string;
  baseLikeCount: number;
  likedByIds: Set<string>;
}

const [maya, mateo, priya, jonas, amara] = SEEDED_PROFILES;

const initialPosts: StoredPost[] = [
  // --- HIDDEN PLACES (6) ---
  {
    id: "post-01",
    author: maya,
    topic: "hidden-places",
    placeName: "Ine Funaya",
    country: "Japan",
    text: "Two hours north of Kyoto by local bus, the wooden boathouses of Ine sit right on the waterline with fishing skiffs parked inside the ground floor like cars in a garage.\n\nWe arrived after the last tour coach left at 4 PM and heard nothing except oars tapping cedar beams and a distant kettle boiling inside a tiny tatami tea room. Stay overnight if you can — watching mist rise off the bay at 5:30 AM makes the detour unforgettable.",
    images: makeImages("p01", "kyoto", "Ine Funaya", "Japan", [
      "Wooden boathouses lining the calm bay of Ine at twilight",
      "Lantern-lit pier reflecting in still harbor water",
      "Morning mist lifting over Kyoto prefecture coastal hills",
    ]),
    baseLikeCount: 148,
    likedByIds: new Set(["user-mateo", "user-priya"]),
    savedByIds: new Set(["user-maya"]),
    createdAt: hoursAgo(2),
    status: "published",
  },
  {
    id: "post-02",
    author: jonas,
    topic: "hidden-places",
    placeName: "Monsaraz",
    country: "Portugal",
    text: "Skip the coastal crowds and drive east to this hilltop walled village overlooking the Alqueva reservoir. Every house is whitewashed lime and schist stone, and by sunset the swallows take over the whole sky.\n\nAt night Monsaraz sits inside an official Dark Sky Reserve — we laid wool blankets on the castle parapet and watched the Milky Way stretch straight down into the lake.",
    images: makeImages("p02", "portugal", "Monsaraz", "Portugal", [
      "Whitewashed stone lane in Monsaraz glowing at dusk",
      "Hilltop view over the Alentejo plains and reservoir",
    ]),
    baseLikeCount: 94,
    likedByIds: new Set(["user-maya"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(7),
    status: "published",
  },
  {
    id: "post-03",
    author: amara,
    topic: "hidden-places",
    placeName: "Wadi Bani Khalid",
    country: "Oman",
    text: "Everyone stops at the first emerald pool near the parking lot, but if you follow the narrow irrigation channel twenty minutes deeper into the canyon, the boulders open into quiet turquoise basins shaded by date palms.\n\nPack water shoes and go on a weekday morning. Two local boys showed me where cold spring water bubbles straight out of the limestone wall.",
    images: makeImages("p03", "oman", "Wadi Bani Khalid", "Oman", [
      "Emerald canyon pools tucked between desert limestone cliffs",
    ]),
    baseLikeCount: 121,
    likedByIds: new Set(["user-jonas"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(13),
    status: "published",
  },
  {
    id: "post-04",
    author: priya,
    topic: "hidden-places",
    placeName: "Kotor Upper Ladder",
    country: "Croatia",
    text: "Just across the border from southern Dalmatia, an old Austro-Hungarian mule path zigzags behind the bay through abandoned stone hamlets where wild figs grow out of crumbled doorways. Halfway up, a grandmother sells cold elderflower syrup and goat cheese from a folding table with the finest view on the Adriatic.",
    images: makeImages("p04", "croatia", "Dalmatian Hinterland", "Croatia", [
      "Stone terraces overlooking the quiet Adriatic cove",
      "Abandoned hillside village surrounded by wild fig trees",
      "Dusk light fading over the coastal ridge",
    ]),
    baseLikeCount: 83,
    likedByIds: new Set(),
    savedByIds: new Set(),
    createdAt: hoursAgo(26),
    status: "published",
  },
  {
    id: "post-05",
    author: jonas,
    topic: "hidden-places",
    placeName: "Sighnaghi Back Lanes",
    country: "Georgia",
    text: "Walk three blocks past the main lookout in Kakheti and the cobbled streets empty completely. Carved wooden balconies lean over courtyards smelling of crushed grapes and woodsmoke, with the snow-covered Greater Caucasus hovering like a mirage across the Alazani valley.",
    images: makeImages("p05", "georgia", "Sighnaghi", "Georgia", [
      "Terracotta roofs and distant Caucasus snow peaks",
    ]),
    baseLikeCount: 77,
    likedByIds: new Set(["user-amara"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(42),
    status: "published",
  },
  {
    id: "post-06",
    author: maya,
    topic: "hidden-places",
    placeName: "Folegandros Chora",
    country: "Greece",
    text: "No cruise port, no beach clubs, just three connected stone squares shaded by giant pepper trees where the whole island gathers at 9 PM. Take the zigzag marble walkway up to the cliffside church twenty minutes before sunset and stay until the ferry lights appear far below.",
    images: makeImages("p06", "greece", "Folegandros", "Greece", [
      "Cliffside whitewashed chapel perched above the Aegean",
      "Quiet Cycladic square under evening lanterns",
    ]),
    baseLikeCount: 112,
    likedByIds: new Set(["user-priya"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(64),
    status: "published",
  },

  // --- HIKER STORIES (6) ---
  {
    id: "post-07",
    author: mateo,
    topic: "hiker-stories",
    placeName: "Laugavegur Trail",
    country: "Iceland",
    text: "Day two out of Landmannalaugar threw sleet, horizontal wind, and blinding sunshine at us in the span of forty minutes. Then the clouds tore open right at Hrafntinnusker and revealed obsidian fields steaming next to neon-yellow rhyolite ridges.\n\nTip for anyone hiking southbound this summer: bring neoprene socks for the river crossings after Emstrur — your toes will thank you when the glacial melt hits mid-calf.",
    images: makeImages("p07", "iceland", "Laugavegur Trail", "Iceland", [
      "Steaming geothermal ridges along the Laugavegur trail",
      "Glacial valley river crossing at golden hour",
      "Highland hut silhouetted against northern twilight",
      "Black sand plains stretching toward Thorsmork",
    ]),
    baseLikeCount: 186,
    likedByIds: new Set(["user-maya", "user-amara"]),
    savedByIds: new Set(["user-maya"]),
    createdAt: hoursAgo(4),
    status: "published",
  },
  {
    id: "post-08",
    author: mateo,
    topic: "hiker-stories",
    placeName: "Laguna de los Tres",
    country: "Argentina",
    text: "We left El Chalten by headlamp at 3:45 AM so we would reach the final moraine climb before first light. The last kilometer is steep loose scree in freezing gusts, and everyone silently debates turning back — until Fitz Roy ignites bright copper against a navy sky and not a single person speaks for ten full minutes.",
    images: makeImages("p08", "argentina", "El Chalten", "Argentina", [
      "Granite spires glowing at sunrise above the glacial lagoon",
      "Wooden footbridge crossing the Fitz Roy valley",
    ]),
    baseLikeCount: 164,
    likedByIds: new Set(["user-jonas"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(11),
    status: "published",
  },
  {
    id: "post-09",
    author: amara,
    topic: "hiker-stories",
    placeName: "Triglav Seven Lakes Valley",
    country: "Slovenia",
    text: "Started above Lake Bohinj and climbed through beech forest until limestone karst took over completely. Each alpine lake changes color as you gain elevation — moss green, chalk blue, mirror steel. Book the mountain huts two months ahead and always order the jota stew with buckwheat spoonbread at dinner.",
    images: makeImages("p09", "slovenia", "Julian Alps", "Slovenia", [
      "Alpine lake mirroring Julian Alps limestone peaks",
    ]),
    baseLikeCount: 91,
    likedByIds: new Set(["user-mateo"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(21),
    status: "published",
  },
  {
    id: "post-10",
    author: jonas,
    topic: "hiker-stories",
    placeName: "Reinebringen Ridge",
    country: "Norway",
    text: "Nearly 1,600 Nepalese Sherpa-built stone steps straight up the mountainside, and every time you stop to catch your breath the fjord shrinks into a toy diorama below. Go at 10 PM in June when the midnight sun sits low over the Lofoten wall and the crowds have gone down for dinner.",
    images: makeImages("p10", "norway", "Lofoten", "Norway", [
      "Midnight sun over Lofoten fishing villages and jagged peaks",
      "Stone ridge steps climbing above Reine fjord",
    ]),
    baseLikeCount: 138,
    likedByIds: new Set(["user-maya"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(33),
    status: "published",
  },
  {
    id: "post-11",
    author: mateo,
    topic: "hiker-stories",
    placeName: "Salkantay Pass",
    country: "Peru",
    text: "Crossing 4,630 meters in thin air teaches you a slow, steady cadence. Two hours after crunching past glacial ice at the pass, we descended into cloud forest where wild orchids and hummingbirds replaced the snow. Drink the coca-muna tea every morning and pack twice as many dry socks as you think you need.",
    images: makeImages("p11", "peru", "Salkantay", "Peru", [
      "High Andean pass framed by snow-capped peaks",
      "Cloud forest switchbacks descending toward the river",
      "Stone terraces emerging through morning fog",
    ]),
    baseLikeCount: 109,
    likedByIds: new Set(),
    savedByIds: new Set(),
    createdAt: hoursAgo(50),
    status: "published",
  },
  {
    id: "post-12",
    author: maya,
    topic: "hiker-stories",
    placeName: "Quiraing Loop",
    country: "Scotland",
    text: "Landslips sculpted this ridge on the Isle of Skye into pillars, hidden plateaus, and emerald lochans that still shift a few centimeters every winter. Wear waterproof gaiters even when the morning forecast looks dry — the peat bogs on the return leg are famously sneaky.",
    images: makeImages("p12", "scotland", "Isle of Skye", "Scotland", [
      "Dramatic basalt cliffs and mist rolling across the Quiraing",
    ]),
    baseLikeCount: 84,
    likedByIds: new Set(["user-priya"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(75),
    status: "published",
  },

  // --- FOOD TRAILS (6) ---
  {
    id: "post-13",
    author: priya,
    topic: "food-trails",
    placeName: "Oaxaca Mercado 20 de Noviembre",
    country: "Mexico",
    text: "Walk straight into the Pasillo de Humo — the Smoke Hall — where charcoal grills line both walls and every stall hands you a woven basket to fill with tasajo beef, chorizo, spring onions, and charred jalapeños.\n\nGrab fresh clayuda tortillas from the women walking the aisle, squeeze lime over everything, and save room for frothy stone-ground hot chocolate three blocks south at dusk.",
    images: makeImages("p13", "mexico", "Oaxaca", "Mexico", [
      "Warm dusk tones over Oaxaca market stalls and mountain silhouettes",
      "Charcoal grill corridor with handmade corn tortillas",
      "Evening plaza lanterns after market dinner",
    ]),
    baseLikeCount: 173,
    likedByIds: new Set(["user-maya", "user-jonas"]),
    savedByIds: new Set(["user-maya"]),
    createdAt: hoursAgo(3),
    status: "published",
  },
  {
    id: "post-14",
    author: priya,
    topic: "food-trails",
    placeName: "Tainan Old Quarter",
    country: "Taiwan",
    text: "Taiwan's oldest city runs on breakfast beef soup — paper-thin slices of fresh beef ladled with boiling sweet-bone broth right at 6 AM before the morning scooters even peak. By noon we had eaten oyster omelets, braised milkfish belly, and shaved mango ice from three family stalls that have been on the same corner for sixty years.",
    images: makeImages("p14", "taiwan", "Tainan", "Taiwan", [
      "Morning temple alley leading to Tainan breakfast stalls",
      "Lanterns glowing above a historic night market lane",
    ]),
    baseLikeCount: 152,
    likedByIds: new Set(["user-amara"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(15),
    status: "published",
  },
  {
    id: "post-15",
    author: maya,
    topic: "food-trails",
    placeName: "Bologna Quadrilatero",
    country: "Italy",
    text: "Skip the reservations with white tablecloths for one evening. Buy a wedge of 36-month Parmigiano, thin-sliced mortadella, and warm tigelle bread from the deli windows on Via Pescherie Vecchie, then carry your paper parcel into Osteria del Sole — the 1465 tavern where they only pour wine and expect you to bring your own picnic.",
    images: makeImages("p15", "italy", "Bologna", "Italy", [
      "Terracotta arcades and dusk silhouettes in Bologna",
      "Evening wine table tucked under historic porticoes",
    ]),
    baseLikeCount: 134,
    likedByIds: new Set(["user-priya", "user-mateo"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(28),
    status: "published",
  },
  {
    id: "post-16",
    author: priya,
    topic: "food-trails",
    placeName: "Hanoi Old Quarter",
    country: "Vietnam",
    text: "Plastic stools six inches off the curb, a cauldron of star-anise broth simmering since 4 AM, and a basket of blistered fried dough sticks on every table. The best bun cha I had all month came from an unmarked alley off Hang Bac where the grill smoke literally guides you from two streets away.",
    images: makeImages("p16", "vietnam", "Hanoi", "Vietnam", [
      "Morning mist over northern Vietnam limestone silhouettes",
    ]),
    baseLikeCount: 118,
    likedByIds: new Set(),
    savedByIds: new Set(),
    createdAt: hoursAgo(45),
    status: "published",
  },
  {
    id: "post-17",
    author: amara,
    topic: "food-trails",
    placeName: "Gaziantep Spice Bazaar",
    country: "Turkey",
    text: "People fly down from Istanbul just to eat breakfast here — flaky pistachio katmer pulled bubbling from a stone oven at 7:30 AM alongside strong tulip glasses of tea. Every copper-smith alley smells faintly of roasted Aleppo pepper and crushed sumac.",
    images: makeImages("p17", "turkey", "Gaziantep", "Turkey", [
      "Sunlit stone domes and spice market rooftops in Gaziantep",
      "Evening bazaar lanterns and copper craft lane",
    ]),
    baseLikeCount: 96,
    likedByIds: new Set(["user-jonas"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(58),
    status: "published",
  },
  {
    id: "post-18",
    author: jonas,
    topic: "food-trails",
    placeName: "Jeonju Hanok Village",
    country: "South Korea",
    text: "Came for traditional stone-pot bibimbap and stayed an extra day for makgeolli alley — where ordering a single copper kettle of chilled rice wine triggers a parade of twelve seasonal side dishes, from sizzling kimchi pancakes to steamed clams, landing on your low table automatically.",
    images: makeImages("p18", "korea", "Jeonju", "South Korea", [
      "Curved tiled hanok rooftops catching late afternoon sun",
    ]),
    baseLikeCount: 89,
    likedByIds: new Set(["user-maya"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(82),
    status: "published",
  },

  // --- SOLO TRAVEL (6) ---
  {
    id: "post-19",
    author: amara,
    topic: "solo-travel",
    placeName: "Milford & Te Anau",
    country: "New Zealand",
    text: "First time driving a small campervan alone down the South Island and honestly the silence was intimidating for the first evening — then completely liberating by day three.\n\nIf you travel solo in Fiordland, book the first morning boat out of Milford Sound when waterfalls are doubled from overnight rain, and chat with folks at the DOC campgrounds while boiling pasta. You are never actually alone unless you want to be.",
    images: makeImages("p19", "newzealand", "Milford Sound", "New Zealand", [
      "Still fjord reflecting towering dark peaks at dawn",
      "Rain clouds lifting above Fiordland valley",
      "Quiet lakeshore campsite at blue hour",
    ]),
    baseLikeCount: 159,
    likedByIds: new Set(["user-maya", "user-mateo"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(6),
    status: "published",
  },
  {
    id: "post-20",
    author: maya,
    topic: "solo-travel",
    placeName: "Leh & Nubra Valley",
    country: "India",
    text: "Give yourself two full slow days in Leh with zero itinerary except drinking ginger-lemon-honey tea on a rooftop while your body adjusts to 3,500 meters. Once acclimatized, sharing a local collective jeep over Khardung La is the easiest way to meet fellow solo travelers heading toward the monasteries.",
    images: makeImages("p20", "india", "Ladakh", "India", [
      "Prayer flags strung across a high Himalayan mountain pass",
      "Evening light settling over Leh valley ridges",
    ]),
    baseLikeCount: 127,
    likedByIds: new Set(["user-priya"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(19),
    status: "published",
  },
  {
    id: "post-21",
    author: amara,
    topic: "solo-travel",
    placeName: "Essaouira Medina",
    country: "Morocco",
    text: "After the lively maze of Marrakech, taking the three-hour coastal bus to Essaouira felt like exhaling. Compact blue-and-white alleys, Atlantic wind off the ramparts, and easy solo lunches of grilled sardines right by the wooden fishing boats. Bring a light windbreaker even in July.",
    images: makeImages("p21", "morocco", "Essaouira", "Morocco", [
      "Archway framing golden afternoon sun in coastal Morocco",
    ]),
    baseLikeCount: 103,
    likedByIds: new Set(["user-jonas"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(36),
    status: "published",
  },
  {
    id: "post-22",
    author: jonas,
    topic: "solo-travel",
    placeName: "San Pedro de Atacama",
    country: "Chile",
    text: "Spent five days biking alone out to Valle de la Luna with a paperback and two liters of water. When you travel without a companion, you notice how dramatically the desert changes hue every twenty minutes from chalk pink to deep indigo. Join a small-group astronomy night with a local guide — the southern sky looks three-dimensional.",
    images: makeImages("p22", "chile", "Atacama Desert", "Chile", [
      "Layered desert ridges under early stars in Atacama",
      "Sunset glow sweeping across salt flat horizons",
    ]),
    baseLikeCount: 92,
    likedByIds: new Set(),
    savedByIds: new Set(),
    createdAt: hoursAgo(53),
    status: "published",
  },
  {
    id: "post-23",
    author: priya,
    topic: "solo-travel",
    placeName: "Salento Coffee Axis",
    country: "Colombia",
    text: "Rode in the back of a Willy's jeep into the wax palm valley at dawn, then spent the afternoon learning how single-estate beans are washed and sun-dried on a hillside finca. The whole town is walkable, warm, and genuinely easy for first-time solo travelers in South America.",
    images: makeImages("p23", "colombia", "Salento", "Colombia", [
      "Colorful Andean village houses below misty green hills",
    ]),
    baseLikeCount: 88,
    likedByIds: new Set(["user-amara"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(71),
    status: "published",
  },
  {
    id: "post-24",
    author: mateo,
    topic: "solo-travel",
    placeName: "Paro Valley",
    country: "Bhutan",
    text: "Traveling solo here means pacing every monastery trail with a local guide who knows every cedar tree and folk story along the ridge. Sitting beside the Paro river at dusk watching archery practice with butter tea in hand was the calmest week of my year.",
    images: makeImages("p24", "bhutan", "Paro Valley", "Bhutan", [
      "Himalayan ridges and prayer flags fluttering above Paro",
      "Quiet valley trail at sunrise",
    ]),
    baseLikeCount: 79,
    likedByIds: new Set(["user-maya"]),
    savedByIds: new Set(),
    createdAt: hoursAgo(96),
    status: "published",
  },
];

const initialComments: StoredComment[] = [
  {
    id: "c-01",
    postId: "post-01",
    author: mateo,
    body: "Did you book the funaya guesthouse directly or through the local tourism office? Adding this to my November rail route.",
    createdAt: hoursAgo(1.5),
    baseLikeCount: 7,
    likedByIds: new Set(["user-maya"]),
  },
  {
    id: "c-02",
    postId: "post-01",
    author: maya,
    body: "Through the Ine Tourism Association website about six weeks ahead! Only a few boathouses take overnight guests so earlier is definitely better.",
    createdAt: hoursAgo(1.1),
    baseLikeCount: 11,
    likedByIds: new Set(["user-mateo"]),
  },
  {
    id: "c-03",
    postId: "post-01",
    author: priya,
    body: "The morning mist detail sold me completely. Also heard the tiny harbor sushi bar serves fish caught that same dawn.",
    createdAt: hoursAgo(0.6),
    baseLikeCount: 5,
    likedByIds: new Set(),
  },
  {
    id: "c-04",
    postId: "post-01",
    author: jonas,
    body: "Cycling around the bay on the free community bikes was my favorite two hours in Japan.",
    createdAt: hoursAgo(0.3),
    baseLikeCount: 3,
    likedByIds: new Set(),
  },
  {
    id: "c-05",
    postId: "post-07",
    author: amara,
    body: "Neoprene socks are the single best piece of Iceland gear advice on the internet. Saved my feet on the Thronga crossing.",
    createdAt: hoursAgo(3),
    baseLikeCount: 14,
    likedByIds: new Set(["user-mateo"]),
  },
  {
    id: "c-06",
    postId: "post-07",
    author: jonas,
    body: "Did you camp or book the mountain huts along the way?",
    createdAt: hoursAgo(2.2),
    baseLikeCount: 2,
    likedByIds: new Set(),
  },
  {
    id: "c-07",
    postId: "post-07",
    author: mateo,
    body: "Tented the whole route — bring extra rock stakes because the volcanic sand at Alftavatn does not hold regular aluminum pegs in wind.",
    createdAt: hoursAgo(1.8),
    baseLikeCount: 9,
    likedByIds: new Set(["user-jonas"]),
  },
  {
    id: "c-08",
    postId: "post-13",
    author: maya,
    body: "Pasillo de Humo is pure sensory magic. Pro tip: go before 1 PM so the charcoal smoke isn't overwhelming yet and you can still pick a bench.",
    createdAt: hoursAgo(2.4),
    baseLikeCount: 8,
    likedByIds: new Set(["user-priya"]),
  },
  {
    id: "c-09",
    postId: "post-13",
    author: amara,
    body: "Saving this for my autumn trip! Which spot did you love for the stone-ground hot chocolate?",
    createdAt: hoursAgo(1.9),
    baseLikeCount: 4,
    likedByIds: new Set(),
  },
  {
    id: "c-10",
    postId: "post-13",
    author: priya,
    body: "Any of the small mills around Mina Street — ask for it made with water (con agua) the traditional way alongside a sweet pan de yema.",
    createdAt: hoursAgo(1.2),
    baseLikeCount: 10,
    likedByIds: new Set(["user-amara"]),
  },
  {
    id: "c-11",
    postId: "post-08",
    author: priya,
    body: "3:45 AM alarms hurt so much until that first copper light hits the spire. Worth every step.",
    createdAt: hoursAgo(8),
    baseLikeCount: 6,
    likedByIds: new Set(),
  },
  {
    id: "c-12",
    postId: "post-19",
    author: mateo,
    body: "DOC campgrounds are the secret to meeting the nicest people on the South Island. Glad the solo van leap paid off!",
    createdAt: hoursAgo(4.5),
    baseLikeCount: 9,
    likedByIds: new Set(["user-amara"]),
  },
  {
    id: "c-13",
    postId: "post-14",
    author: jonas,
    body: "6 AM beef soup in Tainan ruined regular hotel breakfasts for me permanently.",
    createdAt: hoursAgo(10),
    baseLikeCount: 12,
    likedByIds: new Set(["user-priya"]),
  },
  {
    id: "c-14",
    postId: "post-15",
    author: amara,
    body: "Osteria del Sole! Sitting next to ninety-year-old regulars playing cards with a paper bag of mortadella is peak travel.",
    createdAt: hoursAgo(20),
    baseLikeCount: 7,
    likedByIds: new Set(["user-maya"]),
  },
  {
    id: "c-15",
    postId: "post-10",
    author: mateo,
    body: "Going at 10 PM is genius — the steps are way less crowded and the light stays golden for hours.",
    createdAt: hoursAgo(25),
    baseLikeCount: 5,
    likedByIds: new Set(),
  },
  {
    id: "c-16",
    postId: "post-03",
    author: maya,
    body: "Those upper pools beyond the cave trail are unreal. Did you drive yourself from Muscat?",
    createdAt: hoursAgo(9),
    baseLikeCount: 4,
    likedByIds: new Set(),
  },
  {
    id: "c-17",
    postId: "post-03",
    author: amara,
    body: "Yes! Regular sedan handles the paved road all the way to the wadi village without any trouble.",
    createdAt: hoursAgo(7.5),
    baseLikeCount: 6,
    likedByIds: new Set(["user-maya"]),
  },
  {
    id: "c-18",
    postId: "post-20",
    author: jonas,
    body: "Those two acclimatization days in Leh really are non-negotiable. Best ginger tea on earth.",
    createdAt: hoursAgo(14),
    baseLikeCount: 4,
    likedByIds: new Set(),
  },
];

const postsStore: StoredPost[] = initialPosts.map((p) => ({
  ...p,
  likedByIds: new Set(p.likedByIds),
  savedByIds: new Set(p.savedByIds),
  images: p.images.map((img) => ({ ...img })),
}));

const commentsStore: StoredComment[] = initialComments.map((c) => ({
  ...c,
  likedByIds: new Set(c.likedByIds),
}));

const reportsStore: Array<{
  id: string;
  postId?: string;
  commentId?: string;
  reason: string;
  reporterId: string;
  createdAt: string;
}> = [];

let idSeq = 1000;
function nextId(prefix: string): string {
  idSeq += 1;
  return `${prefix}-${idSeq}`;
}

function hydratePost(stored: StoredPost): Post {
  const actorId = getActorId();
  const likedByMe = actorId ? stored.likedByIds.has(actorId) : false;
  const savedByMe = actorId ? stored.savedByIds.has(actorId) : false;
  const commentCount = commentsStore.filter((c) => c.postId === stored.id).length;

  return {
    id: stored.id,
    author: { ...stored.author },
    text: stored.text,
    topic: stored.topic,
    placeName: stored.placeName,
    country: stored.country,
    images: stored.images.map((img) => ({ ...img })),
    likeCount: stored.baseLikeCount + stored.likedByIds.size,
    commentCount,
    likedByMe,
    savedByMe,
    createdAt: stored.createdAt,
    status: stored.status,
  };
}

function hydrateComment(stored: StoredComment): Comment {
  const actorId = getActorId();
  return {
    id: stored.id,
    postId: stored.postId,
    author: { ...stored.author },
    body: stored.body,
    createdAt: stored.createdAt,
    likeCount: stored.baseLikeCount + stored.likedByIds.size,
    likedByMe: actorId ? stored.likedByIds.has(actorId) : false,
  };
}

function activePublishedPosts(): StoredPost[] {
  return postsStore
    .filter((p) => p.status === "published")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export const communityApi = {
  /**
   * BACKEND INTEGRATION POINT:
   * Replace with GET /api/community/posts?topic=...&cursor=...&limit=...
   */
  async listPosts(params: ListPostsParams = {}): Promise<ListPostsResponse> {
    await simulateNetworkDelay();
    assertNotForcedFailure("load the community feed");

    const limit = Math.max(1, params.limit ?? 10);
    let filtered = activePublishedPosts();

    if (params.topic) {
      filtered = filtered.filter((p) => p.topic === params.topic);
    }

    let startIndex = 0;
    if (params.cursor) {
      const idx = filtered.findIndex((p) => p.id === params.cursor);
      startIndex = idx >= 0 ? idx + 1 : filtered.length;
    }

    const slice = filtered.slice(startIndex, startIndex + limit);
    const hasMore = startIndex + limit < filtered.length;
    const nextCursor = hasMore && slice.length > 0 ? slice[slice.length - 1].id : null;

    return {
      posts: slice.map(hydratePost),
      nextCursor,
    };
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with GET /api/community/posts/top?limit=...
   */
  async listTopStories(limit = 5): Promise<Post[]> {
    await simulateNetworkDelay();
    assertNotForcedFailure("load popular stories");

    return activePublishedPosts()
      .map(hydratePost)
      .sort((a, b) => b.likeCount - a.likeCount)
      .slice(0, limit);
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with GET /api/community/posts?topic=...&limit=...
   */
  async listStoriesByTopic(topic: Topic, limit = 5): Promise<Post[]> {
    await simulateNetworkDelay();
    assertNotForcedFailure("load topic stories");

    return activePublishedPosts()
      .filter((p) => p.topic === topic)
      .slice(0, limit)
      .map(hydratePost);
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with GET /api/community/topics/counts
   */
  async listTopicCounts(): Promise<Record<Topic, number>> {
    await simulateNetworkDelay();
    assertNotForcedFailure("load trending topics");

    const counts: Record<Topic, number> = {
      "hidden-places": 0,
      "hiker-stories": 0,
      "food-trails": 0,
      "solo-travel": 0,
    };

    for (const p of activePublishedPosts()) {
      counts[p.topic] += 1;
    }
    return counts;
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with GET /api/community/posts/:id
   */
  async getPost(id: string): Promise<Post | null> {
    await simulateNetworkDelay();
    assertNotForcedFailure("load this story");

    const found = postsStore.find((p) => p.id === id && p.status === "published");
    return found ? hydratePost(found) : null;
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with POST /api/community/posts (after uploading processed WebP blobs to object storage)
   */
  async createPost(input: CreatePostInput): Promise<Post> {
    await simulateNetworkDelay();
    assertNotForcedFailure("publish your story");

    if (!activeActor) {
      throw new Error("Please sign in to share a story.");
    }

    const trimmedText = input.text.trim();
    if (trimmedText.length < 1 || trimmedText.length > 2000) {
      throw new Error("Your post must be between 1 and 2000 characters.");
    }

    const id = nextId("post");
    const created: StoredPost = {
      id,
      author: { ...activeActor },
      text: trimmedText,
      topic: input.topic,
      placeName: input.placeName?.trim() || undefined,
      country: input.country?.trim() || undefined,
      images: input.images.slice(0, 6).map((img, idx) => ({
        id: `${id}-img-${idx + 1}`,
        url: img.url,
        altText: img.altText?.trim() || undefined,
        position: idx,
      })),
      baseLikeCount: 0,
      likedByIds: new Set(),
      savedByIds: new Set(),
      createdAt: new Date().toISOString(),
      status: "published",
    };

    postsStore.unshift(created);
    return hydratePost(created);
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with PATCH /api/community/posts/:id
   */
  async updatePost(id: string, input: UpdatePostInput): Promise<Post> {
    await simulateNetworkDelay();
    assertNotForcedFailure("update your post");

    if (!activeActor) {
      throw new Error("Please sign in to edit your post.");
    }

    const target = postsStore.find((p) => p.id === id && p.status === "published");
    if (!target) {
      throw new Error("Post not found.");
    }
    if (target.author.id !== activeActor.id) {
      throw new Error("You can only edit your own posts.");
    }

    const trimmedText = input.text.trim();
    if (trimmedText.length < 1 || trimmedText.length > 2000) {
      throw new Error("Your post must be between 1 and 2000 characters.");
    }

    target.text = trimmedText;
    target.topic = input.topic;
    target.placeName = input.placeName?.trim() || undefined;
    target.country = input.country?.trim() || undefined;
    if (input.images) {
      target.images = input.images.slice(0, 6).map((img, idx) => ({
        id: `${target.id}-img-${idx + 1}-${Date.now()}`,
        url: img.url,
        altText: img.altText?.trim() || undefined,
        position: idx,
      }));
    }

    return hydratePost(target);
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with DELETE /api/community/posts/:id
   */
  async deletePost(id: string): Promise<void> {
    await simulateNetworkDelay();
    assertNotForcedFailure("delete this post");

    if (!activeActor) {
      throw new Error("Please sign in to delete your post.");
    }

    const target = postsStore.find((p) => p.id === id && p.status === "published");
    if (!target) {
      throw new Error("Post not found.");
    }
    if (target.author.id !== activeActor.id) {
      throw new Error("You can only delete your own posts.");
    }

    target.status = "removed";
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with POST /api/community/posts/:id/like
   */
  async toggleLike(postId: string): Promise<{ liked: boolean; likeCount: number }> {
    await simulateNetworkDelay();
    assertNotForcedFailure("update your like");

    if (!activeActor) {
      throw new Error("Please sign in to like posts.");
    }

    const target = postsStore.find((p) => p.id === postId && p.status === "published");
    if (!target) {
      throw new Error("Post not found.");
    }

    const actorId = activeActor.id;
    let liked: boolean;
    if (target.likedByIds.has(actorId)) {
      target.likedByIds.delete(actorId);
      liked = false;
    } else {
      target.likedByIds.add(actorId);
      liked = true;
    }

    return {
      liked,
      likeCount: target.baseLikeCount + target.likedByIds.size,
    };
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with POST /api/community/posts/:id/save
   */
  async toggleSave(postId: string): Promise<{ saved: boolean }> {
    await simulateNetworkDelay();
    assertNotForcedFailure("update your saved stories");

    if (!activeActor) {
      throw new Error("Please sign in to save posts.");
    }

    const target = postsStore.find((p) => p.id === postId && p.status === "published");
    if (!target) {
      throw new Error("Post not found.");
    }

    const actorId = activeActor.id;
    let saved: boolean;
    if (target.savedByIds.has(actorId)) {
      target.savedByIds.delete(actorId);
      saved = false;
    } else {
      target.savedByIds.add(actorId);
      saved = true;
    }

    return { saved };
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with GET /api/community/posts/:id/comments
   */
  async listComments(postId: string): Promise<Comment[]> {
    await simulateNetworkDelay();
    assertNotForcedFailure("load comments");

    return commentsStore
      .filter((c) => c.postId === postId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .map(hydrateComment);
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with POST /api/community/posts/:id/comments
   */
  async addComment(postId: string, body: string): Promise<Comment> {
    await simulateNetworkDelay();
    assertNotForcedFailure("post your comment");

    if (!activeActor) {
      throw new Error("Please sign in to comment.");
    }

    const trimmed = body.trim();
    if (trimmed.length < 1 || trimmed.length > 1000) {
      throw new Error("Comment must be between 1 and 1000 characters.");
    }

    const postExists = postsStore.some((p) => p.id === postId && p.status === "published");
    if (!postExists) {
      throw new Error("Post not found.");
    }

    const created: StoredComment = {
      id: nextId("c"),
      postId,
      author: { ...activeActor },
      body: trimmed,
      createdAt: new Date().toISOString(),
      baseLikeCount: 0,
      likedByIds: new Set(),
    };

    commentsStore.push(created);
    return hydrateComment(created);
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with DELETE /api/community/comments/:id
   */
  async deleteComment(id: string): Promise<{ postId: string; commentCount: number }> {
    await simulateNetworkDelay();
    assertNotForcedFailure("delete this comment");

    if (!activeActor) {
      throw new Error("Please sign in to delete your comment.");
    }

    const idx = commentsStore.findIndex((c) => c.id === id);
    if (idx === -1) {
      throw new Error("Comment not found.");
    }
    if (commentsStore[idx].author.id !== activeActor.id) {
      throw new Error("You can only delete your own comments.");
    }

    const postId = commentsStore[idx].postId;
    commentsStore.splice(idx, 1);

    const commentCount = commentsStore.filter((c) => c.postId === postId).length;
    return { postId, commentCount };
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with POST /api/community/comments/:id/like
   */
  async toggleCommentLike(id: string): Promise<{ liked: boolean; likeCount: number }> {
    await simulateNetworkDelay();
    assertNotForcedFailure("like this comment");

    if (!activeActor) {
      throw new Error("Please sign in to like comments.");
    }

    const target = commentsStore.find((c) => c.id === id);
    if (!target) {
      throw new Error("Comment not found.");
    }

    const actorId = activeActor.id;
    let liked: boolean;
    if (target.likedByIds.has(actorId)) {
      target.likedByIds.delete(actorId);
      liked = false;
    } else {
      target.likedByIds.add(actorId);
      liked = true;
    }

    return {
      liked,
      likeCount: target.baseLikeCount + target.likedByIds.size,
    };
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with POST /api/community/reports
   */
  async reportContent(input: ReportContentInput): Promise<{ reportId: string }> {
    await simulateNetworkDelay();
    assertNotForcedFailure("submit your report");

    if (!activeActor) {
      throw new Error("Please sign in to report content.");
    }

    const reason = input.reason.trim();
    if (!reason) {
      throw new Error("Please provide a reason for your report.");
    }

    const reportId = nextId("report");
    reportsStore.push({
      id: reportId,
      postId: input.postId,
      commentId: input.commentId,
      reason,
      reporterId: activeActor.id,
      createdAt: new Date().toISOString(),
    });

    return { reportId };
  },

  /**
   * BACKEND INTEGRATION POINT:
   * Replace with GET /api/community/profiles/:username
   */
  async getProfile(username: string): Promise<ProfileWithPosts | null> {
    await simulateNetworkDelay();
    assertNotForcedFailure("load this traveler profile");

    const normalized = username.trim().toLowerCase();
    let profile = SEEDED_PROFILES.find((p) => p.username.toLowerCase() === normalized) ?? null;

    if (!profile && activeActor && activeActor.username.toLowerCase() === normalized) {
      profile = activeActor;
    }

    if (!profile) {
      const fromPost = postsStore.find(
        (p) => p.status === "published" && p.author.username.toLowerCase() === normalized,
      );
      if (fromPost) {
        profile = fromPost.author;
      }
    }

    if (!profile) return null;

    const posts = activePublishedPosts()
      .filter((p) => p.author.username.toLowerCase() === normalized)
      .map(hydratePost);

    return {
      profile: { ...profile },
      posts,
    };
  },
};
