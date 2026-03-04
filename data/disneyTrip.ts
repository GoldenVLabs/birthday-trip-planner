export type RidePark = "Disneyland" | "DCA";
export type TripArea = "Disneyland" | "DCA" | "Both Parks" | "Downtown Disney";
export type RideHeightFilter = "all" | "leo" | "any";
export type RideGroupMode = "list" | "land";
export type ListCategory = "packing" | "stroller" | "snacks" | "buy";
export type TimeSegment = "morning" | "midday" | "night";
export type SortMode = "default" | "best-time";
export type BudgetTier = "green" | "yellow" | "red";
export type DayId = "day1" | "day2" | "day3";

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

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const trip = {
  title: "Leo's 5th Birthday Celebration",
  subtitle: "Disneyland Trip",
  when: "March 2026",
  childName: "Leo",
  childAge: 5,
  childHeightInches: 46,
  highlights: [
    "Disneyland 70th Anniversary treats, decor, and entertainment will be running in both parks.",
    "Disney California Adventure Food and Wine Festival runs March 6 to April 27, 2026.",
    "Eggstravaganza usually lands on select March dates, so keep an eye out for the park-wide egg hunt.",
  ],
};

export const defaultProfiles: Profile[] = [
  { id: "leo", name: "Leo", heightInInches: 46 },
  { id: "hunter", name: "Hunter", heightInInches: null },
  { id: "adults", name: "Adults", heightInInches: null },
];

export const quickPlan = [
  {
    id: "morning-start",
    title: "Morning start",
    detail:
      "Begin in Disneyland. Save Finding Nemo Submarine Voyage for later because it is slow to load and a bad rope-drop choice.",
  },
  {
    id: "galaxys-edge-entries",
    title: "Galaxy's Edge entries",
    detail:
      "There are three ways into Galaxy's Edge: New Orleans Square near Hungry Bear, Frontierland, and Fantasyland.",
  },
  {
    id: "dca-rope-drop",
    title: "DCA rope drop",
    detail:
      "If you start in DCA on another day, the main rope-drop advantage is near Carthay Circle leading into Avengers Campus.",
  },
  {
    id: "night-exit",
    title: "Night exit",
    detail:
      "When ending in DCA, use the Pixar Place Hotel exit between Corn Dog Castle and Seaside Souvenirs to cut the walk back.",
  },
];

export const defaultDayPlans: Record<DayId, DayPlan> = {
  day1: {
    dayId: "day1",
    label: "Disneyland Day",
    park: "Disneyland",
    morning: "Start in Disneyland and use rope drop for your highest-priority rides.",
    midday: "Stay flexible around lunch, character moments, and the Star Wars Disney Visa meet and greet.",
    night: "Finish with a short list of favorites and nighttime atmosphere in Disneyland.",
    timedEvents: [
      {
        id: "day1-star-wars-visa",
        time: "2:00 PM to 6:00 PM",
        title: "Star Wars Disney Visa meet and greet",
        location: "Star Wars Launch Bay",
      },
    ],
  },
  day2: {
    dayId: "day2",
    label: "California Adventure Day",
    park: "DCA",
    morning: "Start in California Adventure and knock out the big priorities early while waits are lower.",
    midday: "Use the Food and Wine booths plus nearby attractions to keep the middle of the day easy.",
    night: "End the night in California Adventure and use the Pixar Place Hotel exit if it saves walking time.",
    timedEvents: [
      {
        id: "day2-visa-character",
        time: "10:30 AM to 1:30 PM",
        title: "Disney Visa character meet and greet",
        location: "Hollywood Land",
      },
      {
        id: "day2-heroic-encounter",
        time: "3:00 PM to 6:00 PM",
        title: "Visa Cardmember Heroic Encounter",
        location: "Avengers Campus",
      },
    ],
  },
  day3: {
    dayId: "day3",
    label: "Disneyland Day 3",
    park: "Disneyland",
    morning: "Use the last Disneyland morning for repeats, missed favorites, or a calmer start.",
    midday: "Grab must-have foods you missed and keep the day open for whatever Leo is most excited about.",
    night: "Close out the trip with one last Disneyland night and any final birthday moments.",
    timedEvents: [],
  },
};

export const timedEvents: TimedEvent[] = [
  {
    id: "star-wars-visa",
    title: "Star Wars Disney Visa character meet and greet",
    park: "Disneyland",
    time: "2:00 PM to 6:00 PM",
    location: "Star Wars Launch Bay, across from Autopia",
    detail: "Strong fit for a Star Wars-heavy Disneyland afternoon.",
  },
  {
    id: "visa-character-dca",
    title: "Disney Visa character meet and greet",
    park: "DCA",
    time: "10:30 AM to 1:30 PM",
    location: "Hollywood Land, near Monsters, Inc.",
    detail: "Characters rotate between Stitch, Pluto, and Minnie Mouse.",
  },
  {
    id: "heroic-encounter",
    title: "Visa Cardmember Heroic Encounter",
    park: "DCA",
    time: "3:00 PM to 6:00 PM",
    location: "Avengers Campus area",
    detail: "Useful to pair with WEB SLINGERS and nearby DCA rides.",
  },
  {
    id: "food-and-wine",
    title: "Food and Wine Festival",
    park: "DCA",
    time: "March 6 to April 27, 2026",
    location: "Festival marketplaces around the park",
    detail: "Look for ramen mac and cheese, chicharron nachos, and strawberry horchata.",
  },
];

export const parkTips: Array<{
  id: string;
  title: string;
  area: TripArea;
  detail: string;
}> = [
  {
    id: "disneyland-starbucks",
    title: "Disneyland Starbucks",
    area: "Disneyland",
    detail: "Main Street U.S.A., east side when facing the castle.",
  },
  {
    id: "dca-starbucks",
    title: "DCA Starbucks",
    area: "DCA",
    detail: "Fiddler, Fifer and Practical Cafe in the same building as Clarabelle's.",
  },
  {
    id: "corn-dog-stop",
    title: "Corn dog stop",
    area: "Disneyland",
    detail: "Little Red Wagon or Stage Door Cafe for the classic Disneyland corn dog.",
  },
  {
    id: "din-tai-fung",
    title: "Hotel dinner escape",
    area: "Downtown Disney",
    detail: "Din Tai Fung is open 10:30 AM to 10:00 PM. Reservations are worth it if you want a calmer meal outside the parks.",
  },
];

export const rides: Ride[] = [
  { id: "rise-of-the-resistance", name: "Star Wars: Rise of the Resistance", park: "Disneyland", minInches: 40, land: "Galaxy's Edge", bestTime: "morning", tags: ["after-dinner"], why: "Big Star Wars priority for Leo." },
  { id: "star-tours", name: "Star Tours", park: "Disneyland", minInches: 40, land: "Tomorrowland", bestTime: "midday", why: "Another Star Wars win without crossing the whole park." },
  { id: "smugglers-run", name: "Millennium Falcon: Smugglers Run", park: "Disneyland", minInches: 38, land: "Galaxy's Edge", bestTime: "morning", why: "Lets Leo stay in the Star Wars section longer." },
  { id: "space-mountain", name: "Space Mountain", park: "Disneyland", minInches: 40, land: "Tomorrowland", bestTime: "night", tags: ["after-dinner"] },
  { id: "tianas-bayou-adventure", name: "Tiana's Bayou Adventure", park: "Disneyland", minInches: 40, land: "Bayou Country", note: "Bring ponchos.", bestTime: "midday", tags: ["hot-day-friendly"] },
  { id: "autopia", name: "Autopia", park: "Disneyland", minInches: 32, land: "Tomorrowland", note: "Passenger works here.", bestTime: "morning" },
  { id: "buzz-lightyear", name: "Buzz Lightyear Astro Blasters", park: "Disneyland", minInches: 0, land: "Tomorrowland", bestTime: "midday", why: "Easy family ride with no height pressure." },
  { id: "big-thunder", name: "Big Thunder Mountain Railroad", park: "Disneyland", minInches: 40, land: "Frontierland", bestTime: "night" },
  { id: "pirates", name: "Pirates of the Caribbean", park: "Disneyland", minInches: 0, land: "New Orleans Square", bestTime: "midday", tags: ["hot-day-friendly"], why: "Classic Disneyland and a cool indoor break." },
  { id: "runaway-railway", name: "Mickey & Minnie's Runaway Railway", park: "Disneyland", minInches: 0, land: "Toontown", bestTime: "morning", why: "Big kid-friendly headliner with no height limit." },
  { id: "haunted-mansion", name: "Haunted Mansion", park: "Disneyland", minInches: 0, land: "New Orleans Square", bestTime: "night", tags: ["after-dinner"] },
  { id: "pirates-lair", name: "Pirate's Lair on Tom Sawyer Island", park: "Disneyland", minInches: 0, land: "Frontierland", bestTime: "midday" },
  { id: "matterhorn", name: "Matterhorn Bobsleds", park: "Disneyland", minInches: 42, land: "Fantasyland", bestTime: "night" },
  { id: "indiana-jones", name: "Indiana Jones Adventure", park: "Disneyland", minInches: 46, land: "Adventureland", note: "Leo is exactly tall enough.", bestTime: "morning", why: "Birthday milestone ride because Leo is exactly tall enough." },
  { id: "radiator-springs", name: "Radiator Springs Racers", park: "DCA", minInches: 40, land: "Cars Land", bestTime: "morning", why: "One of the biggest DCA priorities." },
  { id: "little-mermaid", name: "The Little Mermaid", park: "DCA", minInches: 0, land: "Paradise Gardens Park", bestTime: "midday", tags: ["hot-day-friendly"] },
  { id: "monsters-inc", name: "Monsters, Inc. Mike & Sulley to the Rescue!", park: "DCA", minInches: 0, land: "Hollywood Land", bestTime: "midday", tags: ["hot-day-friendly"] },
  { id: "toy-story-midway", name: "Toy Story Midway Mania!", park: "DCA", minInches: 0, land: "Pixar Pier", bestTime: "morning", why: "Toy Story theme makes this an easy family priority." },
  { id: "guardians", name: "Guardians of the Galaxy - Mission: BREAKOUT!", park: "DCA", minInches: 40, land: "Avengers Campus", bestTime: "night" },
  { id: "web-slingers", name: "WEB SLINGERS: A Spider-Man Adventure", park: "DCA", minInches: 0, land: "Avengers Campus", bestTime: "morning", why: "Great fit for a family stop in Avengers Campus." },
  { id: "soarin", name: "Soarin' Over California", park: "DCA", minInches: 40, land: "Grizzly Peak", bestTime: "midday", tags: ["hot-day-friendly"] },
  { id: "goofys-sky-school", name: "Goofy's Sky School", park: "DCA", minInches: 42, land: "Pixar Pier", bestTime: "night" },
];

export const foodSections: FoodSection[] = [
  {
    id: "breakfast",
    title: "Breakfast",
    subtitle: "Easy starts before the heavy ride block.",
    items: [
      { id: "waffle-cristo", name: "Waffle Cristo", location: "Royal Street Veranda, Disneyland", bestTime: "morning", why: "Special breakfast pick for the birthday trip.", budgetTier: "yellow" },
      { id: "pyms-breakfast", name: "Pym's breakfast", location: "Pym Test Kitchen, DCA", bestTime: "morning", budgetTier: "yellow" },
      { id: "coffee-run", name: "Coffee run", location: "Main Street Starbucks or Fiddler, Fifer and Practical Cafe", bestTime: "morning", budgetTier: "green" },
    ],
  },
  {
    id: "must-haves",
    title: "Must-haves",
    subtitle: "The obvious Disneyland foods worth making room for.",
    items: [
      { id: "corn-dog", name: "Corn dog", location: "Little Red Wagon or Stage Door Cafe", mustHit: true, bestTime: "midday", why: "Classic Disneyland item.", budgetTier: "yellow" },
      { id: "beignets", name: "Mickey-shaped beignets", location: "Mint Julep Bar", mustHit: true, bestTime: "midday", why: "Classic Disneyland snack.", budgetTier: "green" },
      { id: "dole-whip", name: "Dole Whip", location: "Tropical Hideaway or Tiki Juice Bar", mustHit: true, bestTime: "midday", tags: ["hot-day-friendly"], budgetTier: "green" },
      { id: "jack-jack", name: "Jack-Jack Cookie Num Num", location: "Pixar Pier, DCA", mustHit: true, bestTime: "night", tags: ["after-dinner"], why: "Fun Pixar treat to end the day.", budgetTier: "green" },
      { id: "churros", name: "Churros", location: "Cart snack while moving between lands", mustHit: true, bestTime: "night", tags: ["after-dinner"], budgetTier: "green" },
      { id: "monte-cristo", name: "Monte Cristo", location: "Blue Bayou or Cafe Orleans", mustHit: true, bestTime: "midday", why: "Famous Disneyland meal.", budgetTier: "red" },
    ],
  },
  {
    id: "meals",
    title: "Meals",
    subtitle: "Filling meals that work well with a kid-heavy park day.",
    items: [
      { id: "bread-bowl", name: "Soup or gumbo in a bread bowl", location: "Royal Street Veranda", bestTime: "midday", tags: ["hot-day-friendly"], budgetTier: "yellow" },
      { id: "alien-pizza-planet", name: "Alien Pizza Planet", location: "Tomorrowland", note: "Huge portions and good shade outside.", bestTime: "midday", why: "Easy kid-friendly lunch stop.", budgetTier: "yellow" },
      { id: "hungry-bear", name: "Hungry Bear BBQ", location: "Bayou Country", note: "Solid filling sandwich options.", bestTime: "midday", budgetTier: "yellow" },
      { id: "bengal-bbq", name: "Beef skewers", location: "Bengal Barbecue", note: "Small but surprisingly filling.", bestTime: "midday", budgetTier: "green" },
    ],
  },
  {
    id: "budget-reset",
    title: "Budget reset",
    subtitle: "Good value stops when you do not want a full sit-down meal.",
    items: [
      { id: "rancho-sides", name: "Rancho del Zocalo sides", location: "Frontierland", note: "Chips, salsa, beans, rice, tortillas, guacamole.", bestTime: "midday", budgetTier: "green", why: "Best value pick in Disneyland." },
      { id: "cocina-cucamonga", name: "Cocina Cucamonga tacos", location: "San Fransokyo Square, DCA", note: "Street tacos are a strong budget meal.", bestTime: "midday", budgetTier: "green" },
      { id: "street-corn", name: "San Fransokyo street corn", location: "San Fransokyo Square, DCA", bestTime: "midday", budgetTier: "green" },
      { id: "jolly-holiday", name: "Grilled cheese and tomato soup", location: "Jolly Holiday Cafe", bestTime: "midday", budgetTier: "yellow" },
      { id: "good-boy-grocers", name: "DIY snack board", location: "Good Boy! Grocers in Toontown", note: "Easy kid lunch with fruit, cheese, and snacks.", bestTime: "midday", budgetTier: "green" },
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
    why: "Classic Disneyland comfort-food stop with easy family seating.",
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
    why: "Good match if Monte Cristo is on the list.",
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
    why: "Strong lunch reset for grilled cheese and tomato soup.",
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
    why: "One of the best value meal stops in Disneyland.",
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
    why: "Easy DCA breakfast or lunch stop.",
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
    why: "Good budget reset option in DCA.",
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
    notes: "Useful if you want a sit-down break near Pixar Pier.",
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
    { id: "tickets-and-id", label: "Tickets, IDs, and payment cards", completed: false },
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
  if (lower.includes("tiki")) return "Adventureland";
  if (lower.includes("royal street")) return "New Orleans Square";

  return "Anywhere";
}

export const currentLandOptions = Array.from(
  new Set([
    "Anywhere",
    ...rides.map((ride) => ride.land).filter(Boolean),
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
