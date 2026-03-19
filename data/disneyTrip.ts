export type RidePark = "Disneyland" | "DCA";
export type TripArea = "Disneyland" | "DCA" | "Both Parks" | "Downtown Disney";
export type RideHeightFilter = "all" | "child" | "any";
export type RideGroupMode = "list" | "land";
export type ListCategory = "packing" | "stroller" | "snacks" | "buy";
export type TimeSegment = "morning" | "midday" | "night";
export type SortMode = "default" | "best-time";
export type BudgetTier = "green" | "yellow" | "red";
export type DayId = "day1" | "day2" | "day3";
export type LightningLaneType = "single-pass" | "multi-pass" | "none";

export type Ride = {
  id: string;
  name: string;
  park: RidePark;
  minInches: number;
  land?: string;
  note?: string;
  bestTime?: TimeSegment;
  tags?: string[];
  why?: string;
  llType?: LightningLaneType;
  closed?: boolean;
};

export type FoodItem = {
  id: string;
  name: string;
  location: string;
  note?: string;
  mustHit?: boolean;
  bestTime?: TimeSegment;
  tags?: string[];
  why?: string;
  budgetTier?: BudgetTier;
};

export type FoodSection = {
  id: string;
  title: string;
  subtitle: string;
  items: FoodItem[];
};

export type Restaurant = {
  id: string;
  name: string;
  park: RidePark;
  land: string;
  serviceType: "quick" | "table" | "snack";
  cuisine?: string;
  priceTier?: BudgetTier;
  locationQuery?: string;
  why?: string;
  notes?: string;
};

export type TripListItem = {
  id: string;
  label: string;
  completed: boolean;
};

export type TimedEvent = {
  id: string;
  title: string;
  park: TripArea;
  time: string;
  location: string;
  detail: string;
};

export type DayPlanEvent = {
  id: string;
  time: string;
  title: string;
  location?: string;
};

export type DayPlan = {
  dayId: DayId;
  label: string;
  park: RidePark;
  morning: string;
  midday: string;
  night: string;
  timedEvents: DayPlanEvent[];
};

export type Profile = {
  id: string;
  name: string;
  heightInInches: number | null;
};

import {
  CHILD_AGE,
  CHILD_HEIGHT_INCHES,
  CHILD_ID,
  CHILD_NAME,
  COMPANION_2_NAME,
  TRIP_TITLE,
} from "@/constants/trip-config";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const trip = {
  title: TRIP_TITLE,
  subtitle: "Disneyland Trip",
  when: "March 2026",
  childName: CHILD_NAME,
  childAge: CHILD_AGE,
  // Conservative safe height — use a measurement taken close to the trip date.
  // Err on the low side; borderline rides can always be attempted on the day.
  childHeightInches: CHILD_HEIGHT_INCHES,
  highlights: [
    "Disneyland 70th Anniversary — look for special treats, decor, and entertainment in both parks.",
    "DCA Food & Wine Festival runs March 6 to April 27. Hit the kiosks for ramen mac & cheese, chicharrón nachos, and strawberry horchata.",
    "Eggstravaganza Easter egg scavenger hunt runs select days in March — pick up a map at the park.",
    "Star Wars Disney Visa character meet & greet: 2–6 PM at Star Wars Launch Bay, across from Autopia.",
    "DCA Visa character meet & greet (Stitch, Pluto, Minnie): 10:30 AM–1:30 PM in Hollywood Land near Monsters Inc.",
    "Visa Heroic Encounter in Avengers Campus: 3–6 PM.",
  ],
};

export const defaultProfiles: Profile[] = [
  { id: CHILD_ID, name: CHILD_NAME, heightInInches: CHILD_HEIGHT_INCHES },
  { id: "child-2", name: COMPANION_2_NAME, heightInInches: null },
  { id: "adults", name: "Adults", heightInInches: null },
];

export const quickPlan = [
  {
    id: "rope-drop-order",
    title: "Rope drop order",
    detail:
      "Hit Rise of the Resistance and Radiator Springs Racers first — they have the longest waits. Book Lightning Lane Single Pass for one of them the moment the app lets you.",
  },
  {
    id: "galaxys-edge-entries",
    title: "Galaxy's Edge entries",
    detail:
      "There are three ways into Galaxy's Edge: New Orleans Square near Hungry Bear, Frontierland, and Fantasyland. Use whichever is closest.",
  },
  {
    id: "dca-rope-drop",
    title: "DCA rope drop",
    detail:
      "The main DCA rope drop area is near Carthay Circle Theater, leading into Avengers Campus. Head to Pixar Pier after your first couple of rides rather than backtracking from Avengers Campus.",
  },
  {
    id: "night-exit",
    title: "Night exit shortcut",
    detail:
      "When ending in DCA, use the Pixar Place Hotel exit between Corn Dog Castle and Seaside Souvenirs to cut the walk back to the hotel.",
  },
  {
    id: "nemo-warning",
    title: "Skip Finding Nemo at rope drop",
    detail:
      "Finding Nemo Submarine Voyage has a very long load time. Do not use it as an early-day ride — save it for a slow midday or skip it entirely.",
  },
];

export const defaultDayPlans: Record<DayId, DayPlan> = {
  day1: {
    dayId: "day1",
    label: "Disneyland Day",
    park: "Disneyland",
    morning: "Rope drop Disneyland. Prioritize Rise of the Resistance, Runaway Railway, and Smugglers Run before crowds build.",
    midday: "Take a break during peak heat. Hit Pirates, Haunted Mansion, or Mint Julep Bar. Star Wars Visa meet & greet runs 2–6 PM at Launch Bay.",
    night: "Finish with Haunted Mansion, Space Mountain, or Big Thunder. Pick up churros on the way out.",
    timedEvents: [
      {
        id: "day1-star-wars-visa",
        time: "2:00 PM – 6:00 PM",
        title: "Star Wars Disney Visa meet & greet",
        location: "Star Wars Launch Bay, across from Autopia",
      },
    ],
  },
  day2: {
    dayId: "day2",
    label: "California Adventure Day",
    park: "DCA",
    morning: "Rope drop DCA near Carthay Circle into Avengers Campus. Hit WEB SLINGERS and Guardians early. Visa character meet & greet starts at 10:30 AM.",
    midday: "Food & Wine kiosks open mid-morning — perfect for ramen mac & cheese and strawberry horchata. Try Toy Story Midway Mania and Radiator Springs.",
    night: "End near Pixar Pier for Jack-Jack Cookie Num Num. Exit via Pixar Place Hotel between Corn Dog Castle and Seaside Souvenirs to save walk time.",
    timedEvents: [
      {
        id: "day2-visa-character",
        time: "10:30 AM – 1:30 PM",
        title: "Disney Visa character meet & greet",
        location: "Hollywood Land, near Monsters Inc.",
      },
      {
        id: "day2-heroic-encounter",
        time: "3:00 PM – 6:00 PM",
        title: "Visa Cardmember Heroic Encounter",
        location: "Avengers Campus",
      },
    ],
  },
  day3: {
    dayId: "day3",
    label: "Final Day",
    park: "Disneyland",
    morning: "Use the last morning for any rides the birthday kid wants to repeat. Big Thunder and Matterhorn are great third-day picks when crowds are lower.",
    midday: "Knock out any must-have foods you missed — beignets, Dole Whip, corn dog. Birthday kid picks the afternoon.",
    night: "Close out the trip with one last Disneyland night. Let the birthday kid lead.",
    timedEvents: [],
  },
};

export const timedEvents: TimedEvent[] = [
  {
    id: "star-wars-visa",
    title: "Star Wars Disney Visa character meet & greet",
    park: "Disneyland",
    time: "2:00 PM – 6:00 PM",
    location: "Star Wars Launch Bay, across from Autopia",
    detail: "Pair with a Star Wars-heavy Disneyland afternoon.",
  },
  {
    id: "visa-character-dca",
    title: "Disney Visa character meet & greet",
    park: "DCA",
    time: "10:30 AM – 1:30 PM",
    location: "Hollywood Land, near Monsters Inc.",
    detail: "Characters alternate between Stitch, Pluto, and Minnie Mouse.",
  },
  {
    id: "heroic-encounter",
    title: "Visa Cardmember Heroic Encounter",
    park: "DCA",
    time: "3:00 PM – 6:00 PM",
    location: "Avengers Campus",
    detail: "Pair with WEB SLINGERS and nearby DCA rides.",
  },
  {
    id: "food-and-wine",
    title: "DCA Food & Wine Festival",
    park: "DCA",
    time: "March 6 – April 27, 2026",
    location: "Festival marketplaces around the park",
    detail: "Ramen mac & cheese, chicharrón nachos, and strawberry horchata are the picks.",
  },
];

export const parkTips: {
  id: string;
  title: string;
  area: TripArea;
  detail: string;
}[] = [
  {
    id: "disneyland-starbucks",
    title: "Disneyland Starbucks",
    area: "Disneyland",
    detail: "Main Street U.S.A., east (right) side when facing the castle.",
  },
  {
    id: "dca-starbucks",
    title: "DCA Starbucks",
    area: "DCA",
    detail: "Fiddler, Fifer & Practical Cafe — same building as Clarabelle's Hand-Scooped Ice Cream on Buena Vista Street.",
  },
  {
    id: "corn-dog-stop",
    title: "Corn dog stop",
    area: "Disneyland",
    detail: "Little Red Wagon on Main Street or Stage Door Cafe. Get it à la carte at Stage Door.",
  },
  {
    id: "din-tai-fung",
    title: "Hotel dinner escape",
    area: "Downtown Disney",
    detail: "Din Tai Fung (dumplings and bao) is open 10:30 AM – 10 PM. Make reservations online — worth it for a calmer meal.",
  },
  {
    id: "galaxys-edge-entries",
    title: "Galaxy's Edge — 3 entrances",
    area: "Disneyland",
    detail: "Enter through New Orleans Square near Hungry Bear, through Frontierland, or through Fantasyland. Use whichever is closest to where you are.",
  },
  {
    id: "dca-exit-shortcut",
    title: "DCA night exit shortcut",
    area: "DCA",
    detail: "Exit via the Pixar Place Hotel walkway between Corn Dog Castle and Seaside Souvenirs to cut your walk back significantly.",
  },
  {
    id: "nemo-timing",
    title: "Finding Nemo — skip at rope drop",
    area: "Disneyland",
    detail: "Very long load and ride time. A bad early-day pick. Use it as a midday or afternoon slow ride, or skip entirely.",
  },
  {
    id: "dca-rope-drop-tip",
    title: "DCA rope drop position",
    area: "DCA",
    detail: "Stand near Carthay Circle Theater — it leads straight into Avengers Campus. Go to Pixar Pier after your first rides instead of backtracking.",
  },
];

// ─── Rides ────────────────────────────────────────────────────────────────────
// Height filter note: the child's conservative safe height is set in trip-config.ts.
// Rides above that height are borderline or out of reach. Rides marked
// closed: true are removed from the list and suggestions automatically.

export const rides: Ride[] = [
  // ── Disneyland ──────────────────────────────────────────────────────────────
  {
    id: "rise-of-the-resistance",
    name: "Star Wars: Rise of the Resistance",
    park: "Disneyland",
    minInches: 40,
    land: "Galaxy's Edge",
    llType: "single-pass",
    bestTime: "morning",
    why: "Top priority — longest waits in the park. Book LL Single Pass the moment the park opens.",
  },
  {
    id: "smugglers-run",
    name: "Millennium Falcon: Smugglers Run",
    park: "Disneyland",
    minInches: 38,
    land: "Galaxy's Edge",
    llType: "multi-pass",
    bestTime: "morning",
    why: "Keeps you in Galaxy's Edge longer. Great second hit after Rise.",
  },
  {
    id: "runaway-railway",
    name: "Mickey & Minnie's Runaway Railway",
    park: "Disneyland",
    minInches: 0,
    land: "Toontown",
    llType: "multi-pass",
    bestTime: "morning",
    why: "Kid-friendly headliner with no height limit — excellent rope drop target.",
  },
  {
    id: "star-tours",
    name: "Star Tours – The Adventures Continue",
    park: "Disneyland",
    minInches: 40,
    land: "Tomorrowland",
    llType: "multi-pass",
    bestTime: "midday",
    why: "Another Star Wars win without crossing the whole park.",
  },
  {
    id: "buzz-lightyear",
    name: "Buzz Lightyear Astro Blasters",
    park: "Disneyland",
    minInches: 0,
    land: "Tomorrowland",
    llType: "multi-pass",
    bestTime: "midday",
    why: "Easy family ride, no height pressure. Great target-shooting game for young riders.",
  },
  {
    id: "autopia",
    name: "Autopia",
    park: "Disneyland",
    minInches: 32,
    land: "Tomorrowland",
    llType: "multi-pass",
    note: "Child can ride as a passenger with any height.",
    bestTime: "morning",
  },
  {
    id: "its-a-small-world",
    name: "it's a small world",
    park: "Disneyland",
    minInches: 0,
    land: "Fantasyland",
    llType: "multi-pass",
    bestTime: "midday",
    why: "Classic Disneyland — great indoor break, any height, slow queue.",
  },
  {
    id: "roger-rabbit",
    name: "Roger Rabbit's Car Toon Spin",
    park: "Disneyland",
    minInches: 0,
    land: "Toontown",
    llType: "multi-pass",
    bestTime: "morning",
    why: "Fun for young kids, no height limit, pairs well with Runaway Railway in Toontown.",
  },
  {
    id: "pirates",
    name: "Pirates of the Caribbean",
    park: "Disneyland",
    minInches: 0,
    land: "New Orleans Square",
    llType: "none",
    bestTime: "midday",
    tags: ["hot-day-friendly"],
    why: "Classic Disneyland — cool indoor break. No LL so skip if the line is long.",
  },
  {
    id: "haunted-mansion",
    name: "Haunted Mansion",
    park: "Disneyland",
    minInches: 0,
    land: "New Orleans Square",
    llType: "multi-pass",
    bestTime: "night",
    tags: ["after-dinner"],
  },
  {
    id: "tianas-bayou-adventure",
    name: "Tiana's Bayou Adventure",
    park: "Disneyland",
    minInches: 40,
    land: "Bayou Country",
    llType: "multi-pass",
    note: "Bring ponchos — you will get wet.",
    bestTime: "midday",
    tags: ["hot-day-friendly"],
  },
  {
    id: "big-thunder",
    name: "Big Thunder Mountain Railroad",
    park: "Disneyland",
    minInches: 40,
    land: "Frontierland",
    llType: "multi-pass",
    bestTime: "night",
  },
  {
    id: "pirates-lair",
    name: "Pirate's Lair on Tom Sawyer Island",
    park: "Disneyland",
    minInches: 0,
    land: "Frontierland",
    llType: "none",
    bestTime: "midday",
    why: "Free-roam outdoor island. Great for burning energy at midday with no wait.",
  },
  {
    id: "space-mountain",
    name: "Space Mountain",
    park: "Disneyland",
    minInches: 40,
    land: "Tomorrowland",
    llType: "multi-pass",
    bestTime: "night",
    tags: ["after-dinner"],
  },
  {
    id: "matterhorn",
    name: "Matterhorn Bobsleds",
    park: "Disneyland",
    minInches: 42,
    land: "Fantasyland",
    llType: "multi-pass",
    bestTime: "night",
    note: "42\" required — borderline for the birthday kid. Measure before committing.",
  },
  {
    id: "indiana-jones",
    name: "Indiana Jones Adventure",
    park: "Disneyland",
    minInches: 46,
    land: "Adventureland",
    llType: "multi-pass",
    bestTime: "morning",
    note: "46\" required — likely too tall for this trip. Save for next year.",
  },
  {
    id: "ogas-cantina",
    name: "Oga's Cantina",
    park: "Disneyland",
    minInches: 0,
    land: "Galaxy's Edge",
    llType: "single-pass",
    closed: true,
    note: "Closed.",
  },

  // ── Disney California Adventure ─────────────────────────────────────────────
  {
    id: "radiator-springs",
    name: "Radiator Springs Racers",
    park: "DCA",
    minInches: 40,
    land: "Cars Land",
    llType: "single-pass",
    bestTime: "morning",
    why: "Top DCA priority — longest waits. Book LL Single Pass at rope drop if not doing Rise.",
  },
  {
    id: "web-slingers",
    name: "WEB SLINGERS: A Spider-Man Adventure",
    park: "DCA",
    minInches: 0,
    land: "Avengers Campus",
    llType: "multi-pass",
    bestTime: "morning",
    why: "Great rope drop ride with no height limit. Easy family win to open Avengers Campus.",
  },
  {
    id: "toy-story-midway",
    name: "Toy Story Midway Mania!",
    park: "DCA",
    minInches: 0,
    land: "Pixar Pier",
    llType: "multi-pass",
    bestTime: "morning",
    why: "Toy Story fan favorite. No height limit, great for the whole group.",
  },
  {
    id: "little-mermaid",
    name: "The Little Mermaid – Ariel's Undersea Adventure",
    park: "DCA",
    minInches: 0,
    land: "Paradise Gardens Park",
    llType: "multi-pass",
    bestTime: "midday",
    tags: ["hot-day-friendly"],
  },
  {
    id: "monsters-inc",
    name: "Monsters, Inc. Mike & Sulley to the Rescue!",
    park: "DCA",
    minInches: 0,
    land: "Hollywood Land",
    llType: "multi-pass",
    bestTime: "midday",
    tags: ["hot-day-friendly"],
    why: "Near the Visa character meet & greet — easy to combine.",
  },
  {
    id: "soarin",
    name: "Soarin' Around the World",
    park: "DCA",
    minInches: 40,
    land: "Grizzly Peak",
    llType: "multi-pass",
    bestTime: "midday",
    tags: ["hot-day-friendly"],
  },
  {
    id: "guardians",
    name: "Guardians of the Galaxy – Mission: BREAKOUT!",
    park: "DCA",
    minInches: 40,
    land: "Avengers Campus",
    llType: "multi-pass",
    bestTime: "night",
  },
  {
    id: "goofys-sky-school",
    name: "Goofy's Sky School",
    park: "DCA",
    minInches: 42,
    land: "Pixar Pier",
    llType: "multi-pass",
    bestTime: "night",
    note: "42\" required — borderline for the birthday kid. Measure before committing.",
  },
  {
    id: "grizzly-river-run",
    name: "Grizzly River Run",
    park: "DCA",
    minInches: 42,
    land: "Grizzly Peak",
    llType: "multi-pass",
    closed: true,
    note: "Closed all of March 2026.",
  },
  {
    id: "incredicoaster",
    name: "Incredicoaster",
    park: "DCA",
    minInches: 48,
    land: "Pixar Pier",
    llType: "multi-pass",
    closed: true,
    note: "Closed. Also requires 48\" — above child height for this trip.",
  },
];

// ─── Food ─────────────────────────────────────────────────────────────────────

export const foodSections: FoodSection[] = [
  {
    id: "must-have-snacks",
    title: "Must-Have Snacks",
    subtitle: "The iconic Disneyland snacks worth making room for.",
    items: [
      {
        id: "corn-dog",
        name: "Corn Dog",
        location: "Little Red Wagon or Stage Door Cafe, Main Street U.S.A., Disneyland",
        mustHit: true,
        bestTime: "midday",
        why: "The classic Disneyland corn dog. À la carte at Stage Door Cafe.",
        budgetTier: "yellow",
      },
      {
        id: "beignets",
        name: "Mickey-Shaped Beignets",
        location: "Mint Julep Bar, New Orleans Square, Disneyland",
        mustHit: true,
        bestTime: "midday",
        why: "Classic Disneyland snack. Get them fresh and hot.",
        budgetTier: "green",
      },
      {
        id: "dole-whip",
        name: "Dole Whip",
        location: "Tropical Hideaway or Tiki Juice Bar, Adventureland, Disneyland",
        mustHit: true,
        bestTime: "midday",
        tags: ["hot-day-friendly"],
        budgetTier: "green",
      },
      {
        id: "pineapple-sundae",
        name: "Pineapple Upside Down Sundae",
        location: "Tropical Hideaway, Adventureland, Disneyland",
        mustHit: true,
        bestTime: "midday",
        tags: ["hot-day-friendly"],
        why: "Right next to the Dole Whip — an easy double pick-up. About $9.",
        budgetTier: "yellow",
      },
      {
        id: "churros",
        name: "Churros",
        location: "Carts throughout both parks",
        mustHit: true,
        bestTime: "night",
        tags: ["after-dinner"],
        budgetTier: "green",
      },
      {
        id: "jack-jack",
        name: "Jack-Jack Cookie Num Num",
        location: "Pixar Pier, DCA",
        mustHit: true,
        bestTime: "night",
        tags: ["after-dinner"],
        why: "Fun Pixar treat — save it for a Pixar Pier evening stop.",
        budgetTier: "green",
      },
      {
        id: "strawberry-funnel-cake",
        name: "Strawberry Funnel Cake",
        location: "Stage Door Cafe, Main Street U.S.A., Disneyland",
        mustHit: true,
        bestTime: "midday",
        budgetTier: "yellow",
      },
    ],
  },
  {
    id: "must-have-food",
    title: "Must-Have Food",
    subtitle: "Meals and dishes that are worth planning around.",
    items: [
      {
        id: "monte-cristo",
        name: "Monte Cristo Sandwich",
        location: "Blue Bayou or Cafe Orleans, New Orleans Square, Disneyland",
        mustHit: true,
        bestTime: "midday",
        why: "Famous Disneyland meal. The Blue Bayou version comes with atmosphere inside the Pirates ride.",
        budgetTier: "red",
      },
      {
        id: "waffle-cristo",
        name: "Waffle Cristo",
        location: "Royal Street Veranda, New Orleans Square, Disneyland",
        mustHit: false,
        bestTime: "morning",
        why: "Special breakfast pick — a lighter take on the Monte Cristo as a morning option.",
        budgetTier: "yellow",
      },
      {
        id: "bread-bowl",
        name: "Soup or Gumbo in a Sourdough Bread Bowl",
        location: "Royal Street Veranda, New Orleans Square, Disneyland",
        bestTime: "midday",
        budgetTier: "yellow",
      },
      {
        id: "alien-pizza-planet",
        name: "Alien Pizza Planet",
        location: "Tomorrowland, Disneyland",
        bestTime: "midday",
        note: "Huge portions. Shaded terrace outside if inside is full. Great kid-friendly lunch.",
        why: "One of the best kid-friendly lunch stops — great theming for Toy Story fans.",
        budgetTier: "yellow",
      },
    ],
  },
  {
    id: "breakfast",
    title: "Breakfast",
    subtitle: "Easy starts before the heavy ride block.",
    items: [
      {
        id: "pyms-breakfast",
        name: "Pym's Breakfast",
        location: "Pym Test Kitchen, Avengers Campus, DCA",
        bestTime: "morning",
        budgetTier: "yellow",
      },
      {
        id: "coffee-run",
        name: "Coffee Run",
        location: "Main Street Starbucks (east side) or Fiddler, Fifer & Practical Cafe, DCA",
        bestTime: "morning",
        budgetTier: "green",
      },
    ],
  },
  {
    id: "budget-friendly",
    title: "Budget-Friendly",
    subtitle: "Good value stops when you want to save room in the budget.",
    items: [
      {
        id: "rancho-sides",
        name: "Rancho del Zocalo Sides",
        location: "Frontierland, Disneyland",
        note: "Chips, salsa, beans, rice, tortillas, guacamole — $1–7 each. Surprisingly filling.",
        bestTime: "midday",
        budgetTier: "green",
        why: "Best value pick in Disneyland.",
      },
      {
        id: "bengal-bbq",
        name: "Beef Skewers",
        location: "Bengal Barbecue, Adventureland, Disneyland",
        note: "$6–8 each, incredibly filling.",
        bestTime: "midday",
        budgetTier: "green",
      },
      {
        id: "hungry-bear",
        name: "BBQ at Hungry Bear",
        location: "Hungry Bear Barbecue Jamboree, Bayou Country, Disneyland",
        note: "Pulled pork, brisket, and smoked beef — filling sandwiches with fries.",
        bestTime: "midday",
        budgetTier: "yellow",
      },
      {
        id: "jolly-holiday",
        name: "Grilled Cheese and Tomato Soup",
        location: "Jolly Holiday Bakery Cafe, Main Street U.S.A., Disneyland",
        bestTime: "midday",
        budgetTier: "yellow",
        why: "A Disneyland comfort staple. Also great for the Raspberry Rose Macaron.",
      },
      {
        id: "good-boy-grocers",
        name: "DIY Snack Board",
        location: "Good Boy! Grocers, Toontown, Disneyland",
        note: "Mini Babybel, bananas, apples, pickles — all under $5 each. Easy kid lunch.",
        bestTime: "midday",
        budgetTier: "green",
        why: "Fun Pluto-themed spot in Toontown. Best low-key kid lunch in the park.",
      },
      {
        id: "cocina-cucamonga",
        name: "Street Tacos",
        location: "Cocina Cucamonga Mexican Grill, San Fransokyo Square, DCA",
        note: "Carne Asada, Pollo Asado, and Tacos Dorados de Papa — most under $12.",
        bestTime: "midday",
        budgetTier: "green",
      },
      {
        id: "street-corn",
        name: "San Fransokyo Street Corn",
        location: "San Fransokyo Square, DCA",
        bestTime: "midday",
        budgetTier: "green",
      },
    ],
  },
  {
    id: "food-and-wine",
    title: "DCA Food & Wine Festival",
    subtitle: "Festival kiosks open March 6 – April 27. Look for the marketplace booths around the park.",
    items: [
      {
        id: "ramen-mac-cheese",
        name: "Ramen Mac & Cheese",
        location: "Food & Wine Festival kiosk, DCA",
        mustHit: true,
        bestTime: "midday",
        budgetTier: "yellow",
        why: "One of the most talked-about festival items this year.",
      },
      {
        id: "chicharron-nachos",
        name: "Chicharrón Nachos",
        location: "Food & Wine Festival kiosk, DCA",
        mustHit: true,
        bestTime: "midday",
        budgetTier: "yellow",
      },
      {
        id: "strawberry-horchata",
        name: "Strawberry Horchata",
        location: "Food & Wine Festival kiosk, DCA",
        mustHit: true,
        bestTime: "midday",
        tags: ["hot-day-friendly"],
        budgetTier: "green",
      },
    ],
  },
];

export const restaurants: Restaurant[] = [
  {
    id: "plaza-inn",
    name: "Plaza Inn",
    park: "Disneyland",
    land: "Main Street U.S.A.",
    serviceType: "quick",
    cuisine: "American",
    priceTier: "yellow",
    locationQuery: "Plaza Inn Disneyland Park Anaheim CA",
    why: "Classic Disneyland comfort food with easy family seating.",
  },
  {
    id: "cafe-orleans",
    name: "Cafe Orleans",
    park: "Disneyland",
    land: "New Orleans Square",
    serviceType: "table",
    cuisine: "Creole",
    priceTier: "red",
    locationQuery: "Cafe Orleans Disneyland Park Anaheim CA",
    why: "Good match if the Monte Cristo is on the list.",
  },
  {
    id: "blue-bayou",
    name: "Blue Bayou Restaurant",
    park: "Disneyland",
    land: "New Orleans Square",
    serviceType: "table",
    cuisine: "Creole",
    priceTier: "red",
    locationQuery: "Blue Bayou Restaurant Disneyland Park Anaheim CA",
    why: "Monte Cristo served inside the Pirates ride atmosphere. Reservation recommended.",
  },
  {
    id: "jolly-holiday-bakery-cafe",
    name: "Jolly Holiday Bakery Cafe",
    park: "Disneyland",
    land: "Main Street U.S.A.",
    serviceType: "quick",
    cuisine: "Cafe",
    priceTier: "yellow",
    locationQuery: "Jolly Holiday Bakery Cafe Disneyland Park Anaheim CA",
    why: "Grilled cheese, tomato soup, and the Raspberry Rose Macaron.",
  },
  {
    id: "rancho-del-zocalo",
    name: "Rancho del Zocalo Restaurante",
    park: "Disneyland",
    land: "Frontierland",
    serviceType: "quick",
    cuisine: "Mexican",
    priceTier: "green",
    locationQuery: "Rancho del Zocalo Restaurante Disneyland Park Anaheim CA",
    why: "Best value meal in Disneyland — sides start at $1.19.",
  },
  {
    id: "pym-test-kitchen",
    name: "Pym Test Kitchen",
    park: "DCA",
    land: "Avengers Campus",
    serviceType: "quick",
    cuisine: "American",
    priceTier: "yellow",
    locationQuery: "Pym Test Kitchen Disney California Adventure Anaheim CA",
    why: "Easy DCA breakfast or lunch stop in Avengers Campus.",
  },
  {
    id: "cocina-cucamonga-restaurant",
    name: "Cocina Cucamonga Mexican Grill",
    park: "DCA",
    land: "San Fransokyo Square",
    serviceType: "quick",
    cuisine: "Mexican",
    priceTier: "green",
    locationQuery: "Cocina Cucamonga Mexican Grill Disney California Adventure Anaheim CA",
    why: "Best budget meal in DCA. Street tacos mostly under $12.",
  },
  {
    id: "lamplight-lounge-boardwalk",
    name: "Lamplight Lounge Boardwalk Dining",
    park: "DCA",
    land: "Pixar Pier",
    serviceType: "table",
    cuisine: "California",
    priceTier: "red",
    locationQuery: "Lamplight Lounge Disney California Adventure Anaheim CA",
    notes: "Sit-down break near Pixar Pier. Reservation recommended.",
  },
  {
    id: "clarabelles-hand-scooped-ice-cream",
    name: "Clarabelle's Hand-Scooped Ice Cream",
    park: "DCA",
    land: "Buena Vista Street",
    serviceType: "snack",
    cuisine: "Dessert",
    priceTier: "yellow",
    locationQuery: "Clarabelle's Hand-Scooped Ice Cream Disney California Adventure Anaheim CA",
  },
];

export const defaultTripLists: Record<ListCategory, TripListItem[]> = {
  packing: [
    { id: "tickets-and-id", label: "Tickets, IDs, and Disney Visa card", completed: false },
    { id: "phone-battery", label: "Phone charger and battery pack", completed: false },
    { id: "ponchos", label: "Ponchos for Tiana's Bayou Adventure", completed: false },
    { id: "sun-gear", label: "Sunscreen, hats, and sunglasses", completed: false },
  ],
  stroller: [
    { id: "stroller-fan", label: "Stroller fan", completed: false },
    { id: "blanket", label: "Light blanket or sweatshirt", completed: false },
    { id: "wipes", label: "Wipes and hand sanitizer", completed: false },
    { id: "change-of-clothes", label: "Change of clothes", completed: false },
  ],
  snacks: [
    { id: "water", label: "Water bottles", completed: false },
    { id: "granola", label: "Granola bars", completed: false },
    { id: "fruit-snacks", label: "Fruit snacks", completed: false },
    { id: "applesauce", label: "Applesauce pouches", completed: false },
  ],
  buy: [
    { id: "gift-card", label: "Disney gift card for food budget", completed: false },
    { id: "glow-sticks", label: "Glow sticks for nighttime", completed: false },
    { id: "autograph-book", label: "Autograph book and marker", completed: false },
    { id: "portable-fan", label: "Portable fan", completed: false },
  ],
};

export const planningLinks = [
  {
    label: "Official Disneyland Resort site",
    url: "https://disneyland.disney.go.com/",
  },
];

// ─── Helper functions ──────────────────────────────────────────────────────────

export function getRideId(ride: Pick<Ride, "id" | "name" | "park">) {
  return ride.id || `${ride.park}-${slugify(ride.name)}`;
}

export function getFoodId(item: Pick<FoodItem, "id" | "name">, sectionId?: string) {
  return item.id || `${sectionId ?? "food"}-${slugify(item.name)}`;
}

export function getAllFoodItems() {
  return foodSections.flatMap((section) =>
    section.items.map((item) => ({
      ...item,
      sectionId: section.id,
      sectionTitle: section.title,
    }))
  );
}

export function getMustHitFoods() {
  return getAllFoodItems().filter((item) => item.mustHit);
}

export function getFoodLandLabel(location: string) {
  const lower = location.toLowerCase();

  if (lower.includes("tomorrowland")) return "Tomorrowland";
  if (lower.includes("frontierland")) return "Frontierland";
  if (lower.includes("toontown")) return "Toontown";
  if (lower.includes("bayou country")) return "Bayou Country";
  if (lower.includes("new orleans")) return "New Orleans Square";
  if (lower.includes("pixar pier")) return "Pixar Pier";
  if (lower.includes("avengers")) return "Avengers Campus";
  if (lower.includes("cars land")) return "Cars Land";
  if (lower.includes("san fransokyo")) return "San Fransokyo Square";
  if (lower.includes("main street")) return "Main Street U.S.A.";
  if (lower.includes("adventureland")) return "Adventureland";
  if (lower.includes("mint julep")) return "New Orleans Square";
  if (lower.includes("tropical hideaway")) return "Adventureland";
  if (lower.includes("tiki")) return "Adventureland";
  if (lower.includes("royal street")) return "New Orleans Square";
  if (lower.includes("hollywood land")) return "Hollywood Land";
  if (lower.includes("buena vista")) return "Buena Vista Street";
  if (lower.includes("grizzly peak")) return "Grizzly Peak";
  if (lower.includes("paradise gardens")) return "Paradise Gardens Park";

  return "Anywhere";
}

export const currentLandOptions = Array.from(
  new Set([
    "Anywhere",
    ...rides.filter((ride) => !ride.closed).map((ride) => ride.land).filter((land): land is string => land != null),
    ...getAllFoodItems().map((item) => getFoodLandLabel(item.location)),
  ])
).sort((left, right) => {
  if (left === "Anywhere") return -1;
  if (right === "Anywhere") return 1;
  return left.localeCompare(right);
});

export function getVisibleRides(
  allRides: Ride[],
  filters: { park: RidePark | "All"; heightFilter: RideHeightFilter },
  childHeightInches: number
) {
  return allRides
    .filter((ride) => !ride.closed)
    .filter((ride) => (filters.park === "All" ? true : ride.park === filters.park))
    .filter((ride) => {
      if (filters.heightFilter === "all") {
        return true;
      }

      if (filters.heightFilter === "any") {
        return ride.minInches === 0;
      }

      return ride.minInches <= childHeightInches;
    });
}

export function getCurrentTimeSegment(date = new Date()): TimeSegment {
  const hour = date.getHours();

  if (hour < 11) {
    return "morning";
  }

  if (hour < 16) {
    return "midday";
  }

  return "night";
}

export function sortByBestTimeNow<T extends { bestTime?: TimeSegment }>(items: T[], nowSegment: TimeSegment) {
  const rank = (item: T) => {
    if (item.bestTime === nowSegment) {
      return 0;
    }

    if (!item.bestTime) {
      return 1;
    }

    return 2;
  };

  return [...items].sort((left, right) => rank(left) - rank(right));
}

export function getBudgetTierLabel(tier?: BudgetTier) {
  if (tier === "green") return "$";
  if (tier === "yellow") return "$$";
  if (tier === "red") return "$$$";
  return null;
}

export function getLightningLaneLabel(llType?: LightningLaneType) {
  if (llType === "single-pass") return "LL Single Pass";
  if (llType === "multi-pass") return "LL Multi Pass";
  return null;
}

export function getDisplayParkName(park: string): string {
  return park === "DCA" ? "California Adventure" : park;
}

export function formatUiLabel(value: string): string {
  return value.replace(/\bDCA\b/g, "California Adventure");
}
