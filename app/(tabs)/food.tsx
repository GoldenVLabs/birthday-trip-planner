import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ItemMemoryModal } from "@/components/item-memory-modal";
import { openLocationWithFallback } from "@/components/location-actions";
import {
  currentLandOptions,
  foodSections,
  getBudgetTierLabel,
  getFoodId,
  planningLinks,
  restaurants,
  type BudgetTier,
  type FoodItem,
  type Restaurant,
} from "@/data/disneyTrip";
import { useAppState } from "@/state/app-state";

function FilterChip({
  label,
  active,
  onPress,
  activeColor,
  backgroundColor,
  borderColor,
  textColor,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  activeColor: string;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: 999,
        borderWidth: 1,
        borderColor: active ? activeColor : borderColor,
        backgroundColor: active ? activeColor : backgroundColor,
        paddingHorizontal: 14,
        paddingVertical: 9,
      }}
    >
      <Text style={{ color: active ? "#fff" : textColor, fontWeight: "800" }}>{label}</Text>
    </Pressable>
  );
}

function formatTimeLabel(value?: string) {
  if (!value) return null;
  return value === "midday" ? "Best: midday" : `Best: ${value}`;
}

function buildFoodMapsQuery(location: string, foodName: string) {
  return encodeURIComponent(`${foodName}, ${location}, Disneyland Resort, Anaheim CA`);
}

function formatUiLabel(value: string) {
  return value.replace(/\bDCA\b/g, "California Adventure");
}

export default function FoodScreen() {
  const isDark = useColorScheme() === "dark";
  const {
    budgetGuardrail,
    completedFoods,
    currentLand,
    filteredFoodSections,
    foodFilters,
    itemNotes,
    itemPhotos,
    nearMeFoodItems,
    removeItemPhoto,
    resetForTomorrow,
    setBudgetGuardrail,
    setCurrentLand,
    setFoodHideCompleted,
    setFoodSearchQuery,
    setFoodSortMode,
    setItemNote,
    setItemPhoto,
    toggleBudgetTier,
    toggleFoodComplete,
  } = useAppState();

  const background = isDark ? "#111827" : "#fff8ef";
  const card = isDark ? "#1f2937" : "#fffdf8";
  const border = isDark ? "#374151" : "#ead7bf";
  const text = isDark ? "#f9fafb" : "#1f2937";
  const subtext = isDark ? "#d1d5db" : "#6b7280";
  const accent = "#1d4ed8";
  const warm = "#f59e0b";

  const [guardrailDraft, setGuardrailDraft] = useState(
    budgetGuardrail == null ? "" : String(budgetGuardrail)
  );
  const [showRestaurants, setShowRestaurants] = useState(true);
  const [editingItem, setEditingItem] = useState<(FoodItem & { sectionId: string; sectionTitle: string }) | null>(
    null
  );
  const sections = useMemo(
    () =>
      ((filteredFoodSections ?? foodSections ?? []) as Array<{
        id?: string;
        title?: string;
        subtitle?: string;
        items?: (FoodItem & { sectionId?: string; sectionTitle?: string })[];
        data?: (FoodItem & { sectionId?: string; sectionTitle?: string })[];
      }>).map((section, index) => ({
        id: section.id ?? `food-section-${index}`,
        title: section.title ?? "",
        subtitle: section.subtitle ?? "",
        data: (section.data ?? section.items ?? []).map((item) => ({
          ...item,
          sectionId: item.sectionId ?? section.id ?? `food-section-${index}`,
          sectionTitle: item.sectionTitle ?? section.title ?? "",
        })),
      })),
    [filteredFoodSections]
  );

  const activeFilterCount =
    (foodFilters.hideCompleted ? 1 : 0) +
    (foodFilters.searchQuery ? 1 : 0) +
    (foodFilters.sortMode === "best-time" ? 1 : 0) +
    foodFilters.selectedBudgetTiers.length;

  const visibleRestaurants = useMemo(
    () =>
      (restaurants ?? []).filter((restaurant) => {
        const matchesSearch = foodFilters.searchQuery
          ? restaurant.name.toLowerCase().includes(foodFilters.searchQuery.toLowerCase())
          : true;
        const matchesLand = currentLand === "Anywhere" ? true : restaurant.land === currentLand;
        return matchesSearch && matchesLand;
      }),
    [currentLand, foodFilters.searchQuery]
  );

  const mustHitLeft = useMemo(() => {
    return sections
      .flatMap((section) => section.data)
      .filter((item) => item.mustHit && !completedFoods[getFoodId(item, item.sectionId)]).length;
  }, [completedFoods, sections]);

  const openMaps = async (item: { name: string; location: string }) => {
    const query = buildFoodMapsQuery(item.location, item.name);
    await openLocationWithFallback(item.location, `https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  const openOfficialSite = async () => {
    await openLocationWithFallback(
      planningLinks[0].label,
      planningLinks[0].url
    );
  };

  const applyGuardrail = () => {
    const trimmed = guardrailDraft.trim();
    if (!trimmed) {
      setBudgetGuardrail(null);
      return;
    }

    const parsed = Number(trimmed.replace(/[^0-9.]/g, ""));
    if (Number.isNaN(parsed)) {
      Alert.alert("Invalid number", "Enter a daily food budget like 60.");
      return;
    }

    setBudgetGuardrail(parsed);
    setGuardrailDraft(String(parsed));
  };

  const budgetChips: BudgetTier[] = ["green", "yellow", "red"];

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: background }}>
      <ScrollView
        style={{ backgroundColor: background }}
        stickyHeaderIndices={[0, 2]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        <View
          style={{
            backgroundColor: background,
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 12,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "800", color: subtext }}>Food</Text>
          <Text style={{ fontSize: 20, fontWeight: "900", color: text }}>
            Must-hit left {mustHitLeft}
          </Text>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 18 }}>
          <View
            style={{
              gap: 8,
              borderRadius: 22,
              borderWidth: 1,
              borderColor: warm,
              backgroundColor: accent,
              padding: 16,
            }}
          >
            <Text style={{ fontSize: 24, fontWeight: "900", color: "#fff7ed" }}>Food game plan</Text>
            <Text style={{ color: "#dbeafe", lineHeight: 20 }}>
              Keep the must-haves easy to spot, use the budget reset list when you want value, and switch the current land for a quick nearby list.
            </Text>
            <Text style={{ color: "#fff7ed", fontWeight: "800" }}>
              Guardrail: {budgetGuardrail == null ? "Off" : `$${budgetGuardrail}/day`} | Today: $0 tracked
            </Text>
          </View>

          <View
            style={{
              gap: 12,
              borderRadius: 22,
              borderWidth: 1,
              borderColor: border,
              backgroundColor: card,
              padding: 16,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "900", color: text }}>Budget mode</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TextInput
                value={guardrailDraft}
                onChangeText={setGuardrailDraft}
                onBlur={applyGuardrail}
                keyboardType="numeric"
                placeholder="60"
                placeholderTextColor={subtext}
                style={{
                  flex: 1,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: border,
                  backgroundColor: background,
                  color: text,
                  paddingHorizontal: 14,
                  paddingVertical: 11,
                }}
              />
              <Pressable
                onPress={applyGuardrail}
                style={{
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: border,
                  paddingHorizontal: 16,
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: text, fontWeight: "800" }}>Save</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {budgetChips.map((tier) => (
                <FilterChip
                  key={tier}
                  label={`${getBudgetTierLabel(tier)} ${tier}`}
                  active={foodFilters.selectedBudgetTiers.includes(tier)}
                  onPress={() => toggleBudgetTier(tier)}
                  activeColor={accent}
                  backgroundColor={background}
                  borderColor={border}
                  textColor={text}
                />
              ))}
            </ScrollView>
          </View>
        </View>

        <View
          style={{
            backgroundColor: background,
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 12,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: border,
            gap: 10,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 13, fontWeight: "800", color: subtext }}>Shape the food list</Text>
            <View
              style={{
                borderRadius: 999,
                borderWidth: 1,
                borderColor: border,
                backgroundColor: card,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Text style={{ color: text, fontWeight: "800" }}>Active filters: {activeFilterCount}</Text>
            </View>
          </View>

          <TextInput
            value={foodFilters.searchQuery}
            onChangeText={setFoodSearchQuery}
            placeholder="Search foods"
            placeholderTextColor={subtext}
            style={{
              borderRadius: 16,
              borderWidth: 1,
              borderColor: border,
              backgroundColor: card,
              color: text,
              paddingHorizontal: 14,
              paddingVertical: 11,
            }}
          />

          <ScrollView
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 0, paddingRight: 8, gap: 8, alignItems: "center" }}
          >
            <FilterChip
              label="Hide completed"
              active={foodFilters.hideCompleted}
              onPress={() => setFoodHideCompleted(!foodFilters.hideCompleted)}
              activeColor={accent}
              backgroundColor={card}
              borderColor={border}
              textColor={text}
            />
            <FilterChip
              label={foodFilters.sortMode === "best-time" ? "Best time (now)" : "Default order"}
              active={foodFilters.sortMode === "best-time"}
              onPress={() => setFoodSortMode(foodFilters.sortMode === "best-time" ? "default" : "best-time")}
              activeColor={accent}
              backgroundColor={card}
              borderColor={border}
              textColor={text}
            />
            <FilterChip
              label="Restaurants"
              active={showRestaurants}
              onPress={() => setShowRestaurants(!showRestaurants)}
              activeColor={accent}
              backgroundColor={card}
              borderColor={border}
              textColor={text}
            />
            <Pressable
              onPress={() =>
                Alert.alert(
                  "Reset for tomorrow",
                  "This clears only ride and food checkmarks. Lists, notes, photos, and settings stay.",
                  [
                    { text: "Cancel", style: "cancel" },
                    { text: "Reset", style: "destructive", onPress: resetForTomorrow },
                  ]
                )
              }
              style={{
                borderRadius: 999,
                borderWidth: 1,
                borderColor: border,
                backgroundColor: card,
                paddingHorizontal: 14,
                paddingVertical: 9,
              }}
            >
              <Text style={{ color: text, fontWeight: "800" }}>Reset for tomorrow</Text>
            </Pressable>
          </ScrollView>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 16 }}>
          <View
            style={{
              gap: 12,
              borderRadius: 22,
              borderWidth: 1,
              borderColor: border,
              backgroundColor: card,
              padding: 16,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "900", color: text }}>Near me</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {currentLandOptions.map((option) => (
                <FilterChip
                  key={`land-${option}`}
                  label={option}
                  active={currentLand === option}
                  onPress={() => setCurrentLand(option)}
                  activeColor={warm}
                  backgroundColor={background}
                  borderColor={border}
                  textColor={text}
                />
              ))}
            </ScrollView>

            {nearMeFoodItems.slice(0, 5).map((item) => {
              const foodId = getFoodId(item, item.sectionId);
              const done = !!completedFoods[foodId];
              const note = itemNotes[`food:${foodId}`] ?? "";
              const photo = itemPhotos[`food:${foodId}`];
              const bestTimeLabel = formatTimeLabel(item.bestTime);
              return (
                <Pressable
                  key={`near-${foodId}`}
                  onPress={() => toggleFoodComplete(foodId)}
                  onLongPress={() => setEditingItem(item)}
                  style={{
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: done ? accent : border,
                    backgroundColor: isDark ? "#111827" : "#fff3e0",
                    padding: 12,
                    opacity: done ? 0.82 : 1,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        borderWidth: 2,
                        borderColor: done ? accent : border,
                        backgroundColor: done ? accent : "transparent",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {done ? <Text style={{ color: "#fff", fontWeight: "900" }}>X</Text> : null}
                    </View>

                    <View style={{ flex: 1, gap: 4 }}>
                      <Text
                        style={{
                          color: text,
                          fontWeight: "800",
                          textDecorationLine: done ? "line-through" : "none",
                        }}
                      >
                        {item.name}
                      </Text>
                      <Text numberOfLines={1} style={{ color: subtext }}>
                        {item.sectionTitle} | {formatUiLabel(item.location)}
                      </Text>
                      {item.why ? (
                        <Text numberOfLines={1} style={{ color: subtext }}>
                          Why: {item.why}
                        </Text>
                      ) : null}
                      {note ? (
                        <Text numberOfLines={1} style={{ color: subtext }}>
                          Note: {note}
                        </Text>
                      ) : null}
                      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                        {item.budgetTier ? (
                          <View
                            style={{
                              borderRadius: 999,
                              backgroundColor: isDark ? "#111827" : "#fff8ef",
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                            }}
                          >
                            <Text style={{ color: text, fontSize: 12, fontWeight: "800" }}>
                              {getBudgetTierLabel(item.budgetTier)}
                            </Text>
                          </View>
                        ) : null}
                        {bestTimeLabel ? (
                          <View
                            style={{
                              borderRadius: 999,
                              backgroundColor: isDark ? "#111827" : "#fff8ef",
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                            }}
                          >
                            <Text style={{ color: text, fontSize: 12, fontWeight: "800" }}>{bestTimeLabel}</Text>
                          </View>
                        ) : null}
                      </View>
                    </View>

                    <View style={{ gap: 8, alignItems: "center" }}>
                      {photo ? (
                        <Image source={{ uri: photo }} contentFit="cover" style={{ width: 42, height: 42, borderRadius: 10 }} />
                      ) : null}
                      <Pressable onPress={() => openMaps(item)} hitSlop={8}>
                        <MaterialIcons name="place" size={20} color={text} />
                      </Pressable>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {sections.map((section) => (
            <View
              key={section.id}
              style={{
                gap: 12,
                borderRadius: 22,
                borderWidth: 1,
                borderColor: border,
                backgroundColor: card,
                padding: 16,
              }}
            >
              <View style={{ gap: 3 }}>
                <Text style={{ fontSize: 18, fontWeight: "900", color: text }}>{section.title}</Text>
                <Text style={{ color: subtext }}>{formatUiLabel(section.subtitle)}</Text>
              </View>

              {section.data.map((item) => {
                const foodId = getFoodId(item, section.id);
                const done = !!completedFoods[foodId];
                const note = itemNotes[`food:${foodId}`] ?? "";
                const photo = itemPhotos[`food:${foodId}`];
                const bestTimeLabel = formatTimeLabel(item.bestTime);

                return (
                  <Pressable
                    key={`${section.id}-${foodId}`}
                    onPress={() => toggleFoodComplete(foodId)}
                    onLongPress={() => setEditingItem(item)}
                    style={{
                      borderRadius: 18,
                      borderWidth: 1,
                      borderColor: done ? accent : border,
                      backgroundColor: isDark ? "#111827" : "#fff3e0",
                      padding: 12,
                      opacity: done ? 0.82 : 1,
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          borderWidth: 2,
                          borderColor: done ? accent : border,
                          backgroundColor: done ? accent : "transparent",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {done ? <Text style={{ color: "#fff", fontWeight: "900" }}>X</Text> : null}
                      </View>

                      <View style={{ flex: 1, gap: 4 }}>
                        <Text
                          style={{
                            fontSize: 16,
                            fontWeight: "800",
                            color: text,
                            textDecorationLine: done ? "line-through" : "none",
                          }}
                        >
                          {item.name}
                        </Text>
                        <Text numberOfLines={1} style={{ color: subtext }}>
                          {formatUiLabel(item.location)}
                        </Text>
                        {item.why ? (
                          <Text numberOfLines={1} style={{ color: subtext }}>
                            Why: {item.why}
                          </Text>
                        ) : null}
                        {note ? (
                          <Text numberOfLines={1} style={{ color: subtext }}>
                            Note: {note}
                          </Text>
                        ) : null}
                        {item.note ? <Text style={{ color: subtext, lineHeight: 19 }}>{item.note}</Text> : null}

                        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                          {item.budgetTier ? (
                            <View
                              style={{
                                borderRadius: 999,
                                backgroundColor: isDark ? "#0f172a" : "#fff8ef",
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                              }}
                            >
                              <Text style={{ color: text, fontSize: 12, fontWeight: "800" }}>
                                {getBudgetTierLabel(item.budgetTier)}
                              </Text>
                            </View>
                          ) : null}
                          {bestTimeLabel ? (
                            <View
                              style={{
                                borderRadius: 999,
                                backgroundColor: isDark ? "#0f172a" : "#fff8ef",
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                              }}
                            >
                              <Text style={{ color: text, fontSize: 12, fontWeight: "800" }}>{bestTimeLabel}</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>

                      <View style={{ gap: 8, alignItems: "center" }}>
                        {photo ? (
                          <Image source={{ uri: photo }} contentFit="cover" style={{ width: 42, height: 42, borderRadius: 10 }} />
                        ) : null}
                        <Pressable onPress={() => openMaps(item)} hitSlop={8}>
                          <MaterialIcons name="place" size={20} color={text} />
                        </Pressable>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}

          {showRestaurants ? (
            <View
              style={{
                gap: 12,
                borderRadius: 22,
                borderWidth: 1,
                borderColor: border,
                backgroundColor: card,
                padding: 16,
              }}
            >
              <View style={{ gap: 3 }}>
                <Text style={{ fontSize: 18, fontWeight: "900", color: text }}>Restaurants</Text>
                <Text style={{ color: subtext }}>
                  Browse restaurants by land using the same search and near-me filters.
                </Text>
              </View>

              {visibleRestaurants.map((restaurant: Restaurant) => {
                const location = `${restaurant.land} | ${formatUiLabel(restaurant.park)}`;
                const mapsLocation = restaurant.locationQuery ?? `${restaurant.name}, ${location}`;

                return (
                  <View
                    key={restaurant.id}
                    style={{
                      borderRadius: 18,
                      borderWidth: 1,
                      borderColor: border,
                      backgroundColor: isDark ? "#111827" : "#fff3e0",
                      padding: 12,
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text style={{ fontSize: 16, fontWeight: "800", color: text }}>{restaurant.name}</Text>
                        <Text numberOfLines={1} style={{ color: subtext }}>
                          {location}
                        </Text>
                        {restaurant.why ? (
                          <Text numberOfLines={1} style={{ color: subtext }}>
                            Why: {restaurant.why}
                          </Text>
                        ) : null}
                        {restaurant.notes ? (
                          <Text style={{ color: subtext, lineHeight: 19 }}>{restaurant.notes}</Text>
                        ) : null}
                        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                          <View
                            style={{
                              borderRadius: 999,
                              backgroundColor: isDark ? "#0f172a" : "#fff8ef",
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                            }}
                          >
                            <Text style={{ color: text, fontSize: 12, fontWeight: "800" }}>
                              {restaurant.serviceType}
                            </Text>
                          </View>
                          {restaurant.cuisine ? (
                            <View
                              style={{
                                borderRadius: 999,
                                backgroundColor: isDark ? "#0f172a" : "#fff8ef",
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                              }}
                            >
                              <Text style={{ color: text, fontSize: 12, fontWeight: "800" }}>
                                {restaurant.cuisine}
                              </Text>
                            </View>
                          ) : null}
                          {restaurant.priceTier ? (
                            <View
                              style={{
                                borderRadius: 999,
                                backgroundColor: isDark ? "#0f172a" : "#fff8ef",
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                              }}
                            >
                              <Text style={{ color: text, fontSize: 12, fontWeight: "800" }}>
                                {getBudgetTierLabel(restaurant.priceTier)}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                      </View>

                      <Pressable onPress={() => openMaps({ name: restaurant.name, location: mapsLocation })} hitSlop={8}>
                        <MaterialIcons name="place" size={20} color={text} />
                      </Pressable>
                    </View>
                  </View>
                );
              })}

              {visibleRestaurants.length === 0 ? (
                <Text style={{ color: subtext }}>No restaurants match the current search or land filter.</Text>
              ) : null}
            </View>
          ) : null}

          <Pressable
            onPress={openOfficialSite}
            style={{
              borderRadius: 18,
              borderWidth: 2,
              borderColor: warm,
              backgroundColor: accent,
              padding: 16,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "900", color: "#fff7ed" }}>Open Disneyland site</Text>
            <Text style={{ marginTop: 4, color: "#dbeafe" }}>
              Use this for current menus, mobile order, and day-of updates.
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <ItemMemoryModal
        visible={!!editingItem}
        title={editingItem ? `Memories for ${editingItem.name}` : "Memories"}
        note={
          editingItem ? itemNotes[`food:${getFoodId(editingItem, editingItem.sectionId)}`] ?? "" : ""
        }
        photoUri={
          editingItem ? itemPhotos[`food:${getFoodId(editingItem, editingItem.sectionId)}`] : undefined
        }
        backgroundColor="rgba(15, 23, 42, 0.48)"
        cardColor={card}
        borderColor={border}
        textColor={text}
        subtextColor={subtext}
        onClose={() => setEditingItem(null)}
        onSaveNote={(value) => {
          if (editingItem) {
            setItemNote(`food:${getFoodId(editingItem, editingItem.sectionId)}`, value);
          }
        }}
        onSavePhoto={(value) => {
          if (editingItem) {
            setItemPhoto(`food:${getFoodId(editingItem, editingItem.sectionId)}`, value);
          }
        }}
        onRemovePhoto={() => {
          if (editingItem) {
            removeItemPhoto(`food:${getFoodId(editingItem, editingItem.sectionId)}`);
          }
        }}
      />
    </SafeAreaView>
  );
}
