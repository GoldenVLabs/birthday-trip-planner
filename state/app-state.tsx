import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

import {
  currentLandOptions,
  defaultDayPlans,
  defaultProfiles,
  defaultTripLists,
  type DayId,
  type DayPlan,
  getAllFoodItems,
  getCurrentTimeSegment,
  getFoodId,
  getFoodLandLabel,
  getMustHitFoods,
  getRideId,
  getVisibleRides,
  rides,
  sortByBestTimeNow,
  timedEvents,
  trip,
  type BudgetTier,
  type FoodItem,
  type ListCategory,
  type Profile,
  type Ride,
  type RideGroupMode,
  type RideHeightFilter,
  type RidePark,
  type SortMode,
  type TimeSegment,
  type TripListItem,
} from "@/data/disneyTrip";

const STORAGE_KEY = "birthday-trip-planner:state:v2";
const LEGACY_STORAGE_KEY = "birthday-trip-planner:state:v1";

type RideFilters = {
  park: RidePark | "All";
  heightFilter: RideHeightFilter;
  groupBy: RideGroupMode;
  worksForSelectedGroupOnly: boolean;
  hideCompleted: boolean;
  searchQuery: string;
  sortMode: SortMode;
};

type FoodFilters = {
  hideCompleted: boolean;
  searchQuery: string;
  sortMode: SortMode;
  selectedBudgetTiers: BudgetTier[];
};

type PersistedState = {
  completedRides: Record<string, boolean>;
  completedFoods: Record<string, boolean>;
  rideFilters: RideFilters;
  foodFilters: FoodFilters;
  currentLand: string;
  selectedDayId: DayId;
  dayPlanOverrides: Partial<Record<DayId, DayPlan>>;
  lists: Record<ListCategory, TripListItem[]>;
  profiles: Profile[];
  selectedProfileIds: string[];
  ropeDropMode: boolean;
  budgetGuardrail: number | null;
  itemNotes: Record<string, string>;
  itemPhotos: Record<string, string>;
};

type RideGroupClassification = {
  everyoneCanRide: boolean;
  splitRideOption: boolean;
  worksForSelectedGroup: boolean;
};

type FoodItemWithSection = FoodItem & {
  sectionId: string;
  sectionTitle: string;
};

type AppStateContextValue = {
  hydrated: boolean;
  completedRides: Record<string, boolean>;
  completedFoods: Record<string, boolean>;
  rideFilters: RideFilters;
  foodFilters: FoodFilters;
  currentLand: string;
  selectedDayId: DayId;
  activeDayPlan: DayPlan;
  currentTimeSegment: TimeSegment;
  lists: Record<ListCategory, TripListItem[]>;
  profiles: Profile[];
  selectedProfileIds: string[];
  ropeDropMode: boolean;
  budgetGuardrail: number | null;
  itemNotes: Record<string, string>;
  itemPhotos: Record<string, string>;
  visibleRides: Ride[];
  filteredFoodSections: {
    id: string;
    title: string;
    subtitle: string;
    items: FoodItemWithSection[];
  }[];
  nearMeFoodItems: FoodItemWithSection[];
  timedTodayCount: number;
  ridesRemainingCount: number;
  mustHitFoodCount: number;
  nextRideSuggestions: Ride[];
  nextFoodSuggestions: FoodItemWithSection[];
  setRidePark: (park: RidePark | "All") => void;
  setRideHeightFilter: (filter: RideHeightFilter) => void;
  setRideGroupBy: (mode: RideGroupMode) => void;
  setRideWorksForSelectedGroupOnly: (value: boolean) => void;
  setRideHideCompleted: (value: boolean) => void;
  setRideSearchQuery: (value: string) => void;
  setRideSortMode: (value: SortMode) => void;
  setFoodHideCompleted: (value: boolean) => void;
  setFoodSearchQuery: (value: string) => void;
  setFoodSortMode: (value: SortMode) => void;
  toggleBudgetTier: (tier: BudgetTier) => void;
  setCurrentLand: (land: string) => void;
  setSelectedDayId: (dayId: DayId) => void;
  updateDayPlan: (dayId: DayId, plan: DayPlan) => void;
  resetDayPlanToDefault: (dayId: DayId) => void;
  setProfilesSelected: (ids: string[]) => void;
  updateProfileHeight: (profileId: string, heightInInches: number | null) => void;
  setRopeDropMode: (value: boolean) => void;
  toggleRideComplete: (rideId: string) => void;
  toggleFoodComplete: (foodId: string) => void;
  clearRideCompletions: () => void;
  setBudgetGuardrail: (value: number | null) => void;
  addListItem: (category: ListCategory, label: string) => void;
  toggleListItem: (category: ListCategory, itemId: string) => void;
  deleteListItem: (category: ListCategory, itemId: string) => void;
  getRideGroupClassification: (ride: Ride) => RideGroupClassification;
  resetForTomorrow: () => void;
  setItemNote: (key: string, value: string) => void;
  setItemPhoto: (key: string, value: string) => void;
  removeItemPhoto: (key: string) => void;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

const initialState: PersistedState = {
  completedRides: {},
  completedFoods: {},
  rideFilters: {
    park: "All",
    heightFilter: "child",
    groupBy: "list",
    worksForSelectedGroupOnly: false,
    hideCompleted: false,
    searchQuery: "",
    sortMode: "default",
  },
  foodFilters: {
    hideCompleted: false,
    searchQuery: "",
    sortMode: "default",
    selectedBudgetTiers: [],
  },
  currentLand: currentLandOptions[0] ?? "Anywhere",
  selectedDayId: "day1",
  dayPlanOverrides: {},
  lists: defaultTripLists,
  profiles: defaultProfiles,
  selectedProfileIds: defaultProfiles.map((profile) => profile.id),
  ropeDropMode: false,
  budgetGuardrail: 60,
  itemNotes: {},
  itemPhotos: {},
};

function mergeLists(saved?: Partial<Record<ListCategory, TripListItem[]>>) {
  return {
    packing: saved?.packing ?? defaultTripLists.packing,
    stroller: saved?.stroller ?? defaultTripLists.stroller,
    snacks: saved?.snacks ?? defaultTripLists.snacks,
    buy: saved?.buy ?? defaultTripLists.buy,
  };
}

function normalizeProfiles(saved?: Profile[]) {
  if (!saved || saved.length === 0) {
    return defaultProfiles;
  }

  const byId = new Map(saved.map((profile) => [profile.id, profile]));
  return defaultProfiles.map((profile) => {
    const savedProfile = byId.get(profile.id);

    if (!savedProfile) {
      return profile;
    }

    return {
      ...savedProfile,
      heightInInches:
        typeof savedProfile.heightInInches === "number" &&
        Number.isInteger(savedProfile.heightInInches) &&
        savedProfile.heightInInches >= 24 &&
        savedProfile.heightInInches <= 84
          ? savedProfile.heightInInches
          : null,
    };
  });
}

function getAllFoodItemsSorted(currentTimeSegment: TimeSegment) {
  return sortByBestTimeNow(getAllFoodItems(), currentTimeSegment);
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<PersistedState>(initialState);
  const currentTimeSegment = getCurrentTimeSegment();

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const raw = (await AsyncStorage.getItem(STORAGE_KEY)) ?? (await AsyncStorage.getItem(LEGACY_STORAGE_KEY));

        if (!raw || !alive) {
          return;
        }

        const parsed = JSON.parse(raw) as Partial<PersistedState> & {
          rideFilters?: Partial<RideFilters>;
          foodFilters?: Partial<FoodFilters>;
        };

        setState({
          completedRides: parsed.completedRides ?? {},
          completedFoods: parsed.completedFoods ?? {},
          rideFilters: {
            park: parsed.rideFilters?.park ?? initialState.rideFilters.park,
            heightFilter: parsed.rideFilters?.heightFilter ?? initialState.rideFilters.heightFilter,
            groupBy: parsed.rideFilters?.groupBy ?? initialState.rideFilters.groupBy,
            worksForSelectedGroupOnly:
              parsed.rideFilters?.worksForSelectedGroupOnly ?? initialState.rideFilters.worksForSelectedGroupOnly,
            hideCompleted: parsed.rideFilters?.hideCompleted ?? initialState.rideFilters.hideCompleted,
            searchQuery: parsed.rideFilters?.searchQuery ?? initialState.rideFilters.searchQuery,
            sortMode: parsed.rideFilters?.sortMode ?? initialState.rideFilters.sortMode,
          },
          foodFilters: {
            hideCompleted: parsed.foodFilters?.hideCompleted ?? initialState.foodFilters.hideCompleted,
            searchQuery: parsed.foodFilters?.searchQuery ?? initialState.foodFilters.searchQuery,
            sortMode: parsed.foodFilters?.sortMode ?? initialState.foodFilters.sortMode,
            selectedBudgetTiers: parsed.foodFilters?.selectedBudgetTiers ?? initialState.foodFilters.selectedBudgetTiers,
          },
          currentLand:
            parsed.currentLand && currentLandOptions.includes(parsed.currentLand)
              ? parsed.currentLand
              : initialState.currentLand,
          selectedDayId:
            parsed.selectedDayId === "day1" || parsed.selectedDayId === "day2" || parsed.selectedDayId === "day3"
              ? parsed.selectedDayId
              : initialState.selectedDayId,
          dayPlanOverrides: parsed.dayPlanOverrides ?? {},
          lists: mergeLists(parsed.lists),
          profiles: normalizeProfiles(parsed.profiles),
          selectedProfileIds:
            parsed.selectedProfileIds && parsed.selectedProfileIds.length > 0
              ? parsed.selectedProfileIds
              : initialState.selectedProfileIds,
          ropeDropMode: parsed.ropeDropMode ?? initialState.ropeDropMode,
          budgetGuardrail: parsed.budgetGuardrail ?? initialState.budgetGuardrail,
          itemNotes: parsed.itemNotes ?? {},
          itemPhotos: parsed.itemPhotos ?? {},
        });
      } catch {
        if (alive) {
          setState(initialState);
        }
      } finally {
        if (alive) {
          setHydrated(true);
        }
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [hydrated, state]);

  const selectedProfiles = useMemo(() => {
    return state.profiles.filter((profile) => state.selectedProfileIds.includes(profile.id));
  }, [state.profiles, state.selectedProfileIds]);

  const activeDayPlan = useMemo(() => {
    return state.dayPlanOverrides[state.selectedDayId] ?? defaultDayPlans[state.selectedDayId];
  }, [state.dayPlanOverrides, state.selectedDayId]);

  const getRideGroupClassification = (ride: Ride): RideGroupClassification => {
    if (selectedProfiles.length === 0) {
      return {
        everyoneCanRide: true,
        splitRideOption: false,
        worksForSelectedGroup: true,
      };
    }

    const rideMin = ride.minInches || 0;
    const passes = selectedProfiles.map((profile) => {
      if (profile.heightInInches == null) {
        return true;
      }

      return profile.heightInInches >= rideMin;
    });

    const everyoneCanRide = passes.every(Boolean);
    const splitRideOption = passes.some(Boolean) && passes.some((result) => !result);

    return {
      everyoneCanRide,
      splitRideOption,
      worksForSelectedGroup: everyoneCanRide,
    };
  };

  const visibleRides = useMemo(() => {
    const base = getVisibleRides(rides, state.rideFilters, trip.childHeightInches)
      .filter((ride) =>
        state.rideFilters.searchQuery
          ? ride.name.toLowerCase().includes(state.rideFilters.searchQuery.toLowerCase())
          : true
      )
      .filter((ride) => (state.rideFilters.hideCompleted ? !state.completedRides[getRideId(ride)] : true))
      .filter((ride) =>
        state.rideFilters.worksForSelectedGroupOnly ? getRideGroupClassification(ride).worksForSelectedGroup : true
      );

    const sorted =
      state.rideFilters.sortMode === "best-time"
        ? sortByBestTimeNow(base, currentTimeSegment)
        : [...base];

    return sorted.sort((left, right) => {
      if (left.park !== right.park) {
        return left.park.localeCompare(right.park);
      }

      if (state.rideFilters.groupBy === "land" && (left.land ?? "") !== (right.land ?? "")) {
        return (left.land ?? "").localeCompare(right.land ?? "");
      }

      if (left.minInches !== right.minInches) {
        return left.minInches - right.minInches;
      }

      return left.name.localeCompare(right.name);
    });
  }, [currentTimeSegment, state.completedRides, state.rideFilters, selectedProfiles]);

  const filteredFoodSections = useMemo(() => {
    const grouped = new Map<string, FoodItemWithSection[]>();

    (getAllFoodItems() ?? []).forEach((item) => {
      const sectionId = item.sectionId ?? "food";
      grouped.set(sectionId, [...(grouped.get(sectionId) ?? []), item]);
    });

    return Array.from(grouped.entries())
      .map(([sectionId, items]) => {
        const filteredItems = items
          .filter((item) =>
            state.foodFilters.searchQuery
              ? item.name.toLowerCase().includes(state.foodFilters.searchQuery.toLowerCase())
              : true
          )
          .filter((item) =>
            state.foodFilters.hideCompleted ? !state.completedFoods[getFoodId(item, sectionId)] : true
          )
          .filter((item) =>
            state.foodFilters.selectedBudgetTiers.length > 0
              ? item.budgetTier != null && state.foodFilters.selectedBudgetTiers.includes(item.budgetTier)
              : true
          );

        return {
          id: sectionId,
          title: items[0]?.sectionTitle ?? "",
          subtitle: "",
          items:
            state.foodFilters.sortMode === "best-time"
              ? sortByBestTimeNow(filteredItems, currentTimeSegment)
              : filteredItems,
        };
      })
      .filter((section) => (section.items ?? []).length > 0);
  }, [currentTimeSegment, state.completedFoods, state.foodFilters]);

  const nearMeFoodItems = useMemo(() => {
    const allItems = getAllFoodItemsSorted(currentTimeSegment);

    return allItems
      .filter((item) => (state.currentLand === "Anywhere" ? true : getFoodLandLabel(item.location) === state.currentLand))
      .filter((item) =>
        state.foodFilters.searchQuery ? item.name.toLowerCase().includes(state.foodFilters.searchQuery.toLowerCase()) : true
      )
      .filter((item) => (state.foodFilters.hideCompleted ? !state.completedFoods[getFoodId(item, item.sectionId)] : true))
      .filter((item) =>
        state.foodFilters.selectedBudgetTiers.length > 0
          ? item.budgetTier != null && state.foodFilters.selectedBudgetTiers.includes(item.budgetTier)
          : true
      );
  }, [currentTimeSegment, state.completedFoods, state.currentLand, state.foodFilters]);

  const nextRideSuggestions = useMemo(() => {
    // Use the active day's park, not the Rides-tab park filter, so rope drop always matches today's park.
    const activePark = activeDayPlan.park;
    const parkForDay: RidePark | "All" = activePark === "Disneyland" || activePark === "DCA" ? activePark : "All";
    return getVisibleRides(rides, { park: parkForDay, heightFilter: state.rideFilters.heightFilter }, trip.childHeightInches)
      .filter((ride) => !state.completedRides[getRideId(ride)])
      .slice(0, 3);
  }, [activeDayPlan.park, state.completedRides, state.rideFilters.heightFilter]);

  const nextFoodSuggestions = useMemo(() => {
    return getMustHitFoods()
      .filter((item) => !state.completedFoods[getFoodId(item, item.sectionId)])
      .slice(0, 3);
  }, [state.completedFoods]);

  const value = useMemo<AppStateContextValue>(() => {
    return {
      hydrated,
      completedRides: state.completedRides,
      completedFoods: state.completedFoods,
      rideFilters: state.rideFilters,
      foodFilters: state.foodFilters,
      currentLand: state.currentLand,
      selectedDayId: state.selectedDayId,
      activeDayPlan,
      currentTimeSegment,
      lists: state.lists,
      profiles: state.profiles,
      selectedProfileIds: state.selectedProfileIds,
      ropeDropMode: state.ropeDropMode,
      budgetGuardrail: state.budgetGuardrail,
      itemNotes: state.itemNotes,
      itemPhotos: state.itemPhotos,
      visibleRides,
      filteredFoodSections,
      nearMeFoodItems,
      timedTodayCount: timedEvents.filter((event) => /am|pm/i.test(event.time)).length,
      ridesRemainingCount: rides.filter((ride) => !state.completedRides[getRideId(ride)]).length,
      mustHitFoodCount: getMustHitFoods().filter((item) => !state.completedFoods[getFoodId(item, item.sectionId)]).length,
      nextRideSuggestions,
      nextFoodSuggestions,
      setRidePark: (park) =>
        setState((current) => ({
          ...current,
          rideFilters: { ...current.rideFilters, park },
        })),
      setRideHeightFilter: (heightFilter) =>
        setState((current) => ({
          ...current,
          rideFilters: { ...current.rideFilters, heightFilter },
        })),
      setRideGroupBy: (groupBy) =>
        setState((current) => ({
          ...current,
          rideFilters: { ...current.rideFilters, groupBy },
        })),
      setRideWorksForSelectedGroupOnly: (worksForSelectedGroupOnly) =>
        setState((current) => ({
          ...current,
          rideFilters: { ...current.rideFilters, worksForSelectedGroupOnly },
        })),
      setRideHideCompleted: (hideCompleted) =>
        setState((current) => ({
          ...current,
          rideFilters: { ...current.rideFilters, hideCompleted },
        })),
      setRideSearchQuery: (searchQuery) =>
        setState((current) => ({
          ...current,
          rideFilters: { ...current.rideFilters, searchQuery },
        })),
      setRideSortMode: (sortMode) =>
        setState((current) => ({
          ...current,
          rideFilters: { ...current.rideFilters, sortMode },
        })),
      setFoodHideCompleted: (hideCompleted) =>
        setState((current) => ({
          ...current,
          foodFilters: { ...current.foodFilters, hideCompleted },
        })),
      setFoodSearchQuery: (searchQuery) =>
        setState((current) => ({
          ...current,
          foodFilters: { ...current.foodFilters, searchQuery },
        })),
      setFoodSortMode: (sortMode) =>
        setState((current) => ({
          ...current,
          foodFilters: { ...current.foodFilters, sortMode },
        })),
      toggleBudgetTier: (tier) =>
        setState((current) => ({
          ...current,
          foodFilters: {
            ...current.foodFilters,
            selectedBudgetTiers: current.foodFilters.selectedBudgetTiers.includes(tier)
              ? current.foodFilters.selectedBudgetTiers.filter((value) => value !== tier)
              : [...current.foodFilters.selectedBudgetTiers, tier],
          },
        })),
      setCurrentLand: (currentLand) =>
        setState((current) => ({
          ...current,
          currentLand,
        })),
      setSelectedDayId: (selectedDayId) =>
        setState((current) => ({
          ...current,
          selectedDayId,
        })),
      updateDayPlan: (dayId, plan) =>
        setState((current) => ({
          ...current,
          dayPlanOverrides: {
            ...current.dayPlanOverrides,
            [dayId]: plan,
          },
        })),
      resetDayPlanToDefault: (dayId) =>
        setState((current) => {
          const nextOverrides = { ...current.dayPlanOverrides };
          delete nextOverrides[dayId];
          return {
            ...current,
            dayPlanOverrides: nextOverrides,
          };
        }),
      setProfilesSelected: (selectedProfileIds) =>
        setState((current) => ({
          ...current,
          selectedProfileIds,
        })),
      updateProfileHeight: (profileId, heightInInches) =>
        setState((current) => ({
          ...current,
          profiles: current.profiles.map((profile) =>
            profile.id === profileId
              ? {
                  ...profile,
                  heightInInches,
                }
              : profile
          ),
        })),
      setRopeDropMode: (ropeDropMode) =>
        setState((current) => ({
          ...current,
          ropeDropMode,
        })),
      toggleRideComplete: (rideId) =>
        setState((current) => ({
          ...current,
          completedRides: {
            ...current.completedRides,
            [rideId]: !current.completedRides[rideId],
          },
        })),
      toggleFoodComplete: (foodId) =>
        setState((current) => ({
          ...current,
          completedFoods: {
            ...current.completedFoods,
            [foodId]: !current.completedFoods[foodId],
          },
        })),
      clearRideCompletions: () =>
        setState((current) => ({
          ...current,
          completedRides: {},
        })),
      setBudgetGuardrail: (budgetGuardrail) =>
        setState((current) => ({
          ...current,
          budgetGuardrail,
        })),
      addListItem: (category, label) => {
        const trimmed = label.trim();
        if (!trimmed) {
          return;
        }

        setState((current) => ({
          ...current,
          lists: {
            ...current.lists,
            [category]: [
              ...current.lists[category],
              {
                id: `${category}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                label: trimmed,
                completed: false,
              },
            ],
          },
        }));
      },
      toggleListItem: (category, itemId) =>
        setState((current) => ({
          ...current,
          lists: {
            ...current.lists,
            [category]: current.lists[category].map((item) =>
              item.id === itemId ? { ...item, completed: !item.completed } : item
            ),
          },
        })),
      deleteListItem: (category, itemId) =>
        setState((current) => ({
          ...current,
          lists: {
            ...current.lists,
            [category]: current.lists[category].filter((item) => item.id !== itemId),
          },
        })),
      getRideGroupClassification,
      resetForTomorrow: () =>
        setState((current) => ({
          ...current,
          completedRides: {},
          completedFoods: {},
        })),
      setItemNote: (key, value) =>
        setState((current) => ({
          ...current,
          itemNotes: {
            ...current.itemNotes,
            [key]: value,
          },
        })),
      setItemPhoto: (key, value) =>
        setState((current) => ({
          ...current,
          itemPhotos: {
            ...current.itemPhotos,
            [key]: value,
          },
        })),
      removeItemPhoto: (key) =>
        setState((current) => {
          const next = { ...current.itemPhotos };
          delete next[key];
          return {
            ...current,
            itemPhotos: next,
          };
        }),
    };
  }, [activeDayPlan, currentTimeSegment, filteredFoodSections, hydrated, nearMeFoodItems, nextFoodSuggestions, nextRideSuggestions, selectedProfiles, state, visibleRides]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const value = useContext(AppStateContext);

  if (!value) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }

  return value;
}
