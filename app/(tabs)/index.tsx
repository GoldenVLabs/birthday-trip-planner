import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  ImageBackground,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { openLocationWithFallback } from "@/components/location-actions";
import {
  defaultDayPlans,
  getFoodId,
  getMustHitFoods,
  parkTips,
  planningLinks,
  trip,
  type DayId,
  type DayPlan,
  type DayPlanEvent,
} from "@/data/disneyTrip";
import { useAppState } from "@/state/app-state";

function SectionCard({
  title,
  children,
  backgroundColor,
  borderColor,
  titleColor,
}: {
  title: string;
  children: React.ReactNode;
  backgroundColor: string;
  borderColor: string;
  titleColor: string;
}) {
  return (
    <View
      style={{
        gap: 12,
        borderRadius: 24,
        borderWidth: 1,
        borderColor,
        backgroundColor,
        padding: 16,
      }}
    >
      <Text style={{ fontSize: 19, fontWeight: "900", color: titleColor }}>{title}</Text>
      {children}
    </View>
  );
}

function getDisplayParkName(park: string) {
  return park === "DCA" ? "California Adventure" : park;
}

function formatUiLabel(value: string) {
  return value.replace(/\bDCA\b/g, "California Adventure");
}

export default function TodayScreen() {
  const router = useRouter();
  const isDark = useColorScheme() === "dark";
  const {
    completedFoods,
    activeDayPlan,
    nextFoodSuggestions,
    nextRideSuggestions,
    resetForTomorrow,
    resetDayPlanToDefault,
    ropeDropMode,
    setCurrentLand,
    setSelectedDayId,
    setRidePark,
    setRopeDropMode,
    toggleFoodComplete,
    toggleRideComplete,
    updateDayPlan,
    selectedDayId,
  } = useAppState();

  const background = isDark ? "#111827" : "#fff8ef";
  const card = isDark ? "#1f2937" : "#fffdf8";
  const border = isDark ? "#374151" : "#ead7bf";
  const text = isDark ? "#f9fafb" : "#1f2937";
  const subtext = isDark ? "#d1d5db" : "#6b7280";
  const accent = "#1d4ed8";
  const warm = "#f59e0b";
  const [editOpen, setEditOpen] = useState(false);
  const [draftPlan, setDraftPlan] = useState<DayPlan>(activeDayPlan);

  useEffect(() => {
    setDraftPlan(activeDayPlan);
  }, [activeDayPlan, editOpen]);

  const openOfficialSite = async () => {
    await Linking.openURL(planningLinks[0].url);
  };

  const openMaps = async () => {
    const label = "Disneyland Park Anaheim CA";
    const url = "https://www.google.com/maps/search/?api=1&query=Disneyland+Park+Anaheim+CA";
    await openLocationWithFallback(label, url);
  };

  const ropeDropItems = useMemo(() => {
    const rideItems = nextRideSuggestions.map((ride) => ({
      id: `ride:${ride.id}`,
      title: ride.name,
      subtitle: `${getDisplayParkName(ride.park)} | ${ride.land ?? "Park area"}`,
      kind: "ride" as const,
      done: false,
      onToggle: () => toggleRideComplete(ride.id),
      onOpen: () => {
        setRidePark(ride.park);
        router.push("/(tabs)/explore");
      },
    }));

    const foodItems = nextFoodSuggestions.map((item) => ({
      id: `food:${item.id}`,
      title: item.name,
      subtitle: `${item.sectionTitle} | ${formatUiLabel(item.location)}`,
      kind: "food" as const,
      done: !!completedFoods[getFoodId(item, item.sectionId)],
      onToggle: () => toggleFoodComplete(getFoodId(item, item.sectionId)),
      onOpen: () => {
        setCurrentLand("Anywhere");
        router.push("/(tabs)/food");
      },
    }));

    return [...rideItems, ...foodItems].slice(0, 6);
  }, [
    completedFoods,
    nextFoodSuggestions,
    nextRideSuggestions,
    router,
    setCurrentLand,
    setRidePark,
    toggleFoodComplete,
    toggleRideComplete,
  ]);

  const uncompletedMustHits = getMustHitFoods().filter((item) => !completedFoods[getFoodId(item, item.sectionId)]);
  const dayIds: DayId[] = ["day1", "day2", "day3"];

  const addTimedEvent = () => {
    setDraftPlan((current) => ({
      ...current,
      timedEvents: [
        ...current.timedEvents,
        { id: `${current.dayId}-event-${Date.now()}`, time: "", title: "", location: "" },
      ],
    }));
  };

  const updateTimedEvent = (eventId: string, field: keyof DayPlanEvent, value: string) => {
    setDraftPlan((current) => ({
      ...current,
      timedEvents: current.timedEvents.map((event) =>
        event.id === eventId ? { ...event, [field]: value } : event
      ),
    }));
  };

  const removeTimedEvent = (eventId: string) => {
    setDraftPlan((current) => ({
      ...current,
      timedEvents: current.timedEvents.filter((event) => event.id !== eventId),
    }));
  };

  const displayParkName = getDisplayParkName(activeDayPlan.park);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: background }}>
      <ScrollView
        style={{ backgroundColor: background }}
        stickyHeaderIndices={[0]}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        <View
          style={{
            backgroundColor: background,
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 12,
            gap: 10,
          }}
        >
          <View>
            <Text style={{ fontSize: 14, fontWeight: "800", color: subtext }}>Today</Text>
            <Text style={{ fontSize: 20, fontWeight: "900", color: text }}>{trip.title}</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingRight: 8 }}
          >
            {dayIds.map((dayId) => {
              const active = selectedDayId === dayId;
              return (
                <Pressable
                  key={dayId}
                  onPress={() => setSelectedDayId(dayId)}
                  style={{
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: active ? warm : border,
                    backgroundColor: active ? accent : card,
                    paddingHorizontal: 14,
                    paddingVertical: 9,
                  }}
                >
                  <Text style={{ color: active ? "#fff7ed" : text, fontWeight: "800" }}>
                    {defaultDayPlans[dayId].label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              onPress={() => setRopeDropMode(!ropeDropMode)}
              style={{
                borderRadius: 999,
                borderWidth: 1,
                borderColor: ropeDropMode ? warm : border,
                backgroundColor: ropeDropMode ? accent : card,
                paddingHorizontal: 14,
                paddingVertical: 9,
              }}
            >
              <Text style={{ color: ropeDropMode ? "#fff7ed" : text, fontWeight: "800" }}>Rope Drop Mode</Text>
            </Pressable>

            <Pressable
              onPress={() => setEditOpen(true)}
              style={{
                borderRadius: 999,
                borderWidth: 1,
                borderColor: border,
                backgroundColor: card,
                paddingHorizontal: 14,
                paddingVertical: 9,
              }}
            >
              <Text style={{ color: text, fontWeight: "800" }}>Edit</Text>
            </Pressable>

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
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 18 }}>
          <View
            style={{
              borderRadius: 30,
              overflow: "hidden",
              borderWidth: 1,
              borderColor: border,
            }}
          >
            <ImageBackground
              source={require("@/assets/images/disney-castle12.jpg")}
              resizeMode="cover"
              style={{ minHeight: 210, justifyContent: "flex-end" }}
            >
              <View style={{ padding: 16, gap: 8 }}>
                <Text
                  style={{
                    fontSize: 30,
                    fontWeight: "900",
                    color: "#fff7ed",
                    textShadowColor: "rgba(0, 0, 0, 0.7)",
                    textShadowOffset: { width: 0, height: 2 },
                    textShadowRadius: 10,
                  }}
                >
                  {trip.title}
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "800",
                    color: "#fef3c7",
                    textShadowColor: "rgba(0, 0, 0, 0.7)",
                    textShadowOffset: { width: 0, height: 2 },
                    textShadowRadius: 10,
                  }}
                >
                  {trip.subtitle} | {trip.when}
                </Text>
              </View>
            </ImageBackground>
          </View>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={openOfficialSite}
              style={{
                flex: 1,
                borderRadius: 22,
                borderWidth: 2,
                borderColor: "#f59e0b",
                backgroundColor: "#1d4ed8",
                padding: 16,
              }}
            >
              <Text style={{ fontSize: 17, fontWeight: "900", color: "#fff7ed" }}>
                Open official Disneyland info
              </Text>
              <Text style={{ marginTop: 4, color: "#dbeafe" }}>
                Check park details, entertainment, and event updates.
              </Text>
            </Pressable>

            <Pressable
              onPress={openMaps}
              style={{
                justifyContent: "center",
                borderRadius: 22,
                borderWidth: 1,
                borderColor: border,
                backgroundColor: card,
                paddingHorizontal: 18,
                paddingVertical: 14,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: "900", color: text }}>Maps</Text>
              <Text style={{ marginTop: 4, color: subtext }}>Open</Text>
            </Pressable>
          </View>

          <SectionCard title={ropeDropMode ? "Rope drop priorities" : "Next up"} backgroundColor={card} borderColor={border} titleColor={text}>
            {ropeDropMode ? (
              ropeDropItems.length > 0 ? (
                ropeDropItems.map((item) => (
                  <View
                    key={item.id}
                    style={{
                      gap: 8,
                      borderRadius: 18,
                      backgroundColor: isDark ? "#111827" : "#fff3e0",
                      padding: 14,
                    }}
                  >
                    <Pressable onPress={item.onOpen} style={{ gap: 4 }}>
                      <Text style={{ fontSize: 18, fontWeight: "900", color: text }}>{item.title}</Text>
                      <Text style={{ color: subtext }}>{item.subtitle}</Text>
                    </Pressable>
                    <Pressable
                      onPress={item.onToggle}
                      style={{
                        borderRadius: 16,
                        borderWidth: 1,
                        borderColor: "#f59e0b",
                        backgroundColor: "#1d4ed8",
                        paddingVertical: 12,
                        alignItems: "center",
                      }}
                    >
                      <Text style={{ color: "#fff7ed", fontWeight: "900" }}>
                        Mark {item.kind === "ride" ? "ride" : "food"} done
                      </Text>
                    </Pressable>
                  </View>
                ))
              ) : (
                <Text style={{ color: subtext }}>Nothing left in the current priority stack.</Text>
              )
            ) : nextRideSuggestions.length > 0 ? (
              nextRideSuggestions.map((ride) => (
                <Pressable
                  key={ride.id}
                  onPress={() => {
                    setRidePark(ride.park);
                    router.push("/(tabs)/explore");
                  }}
                  style={{
                    gap: 4,
                    borderRadius: 18,
                    backgroundColor: isDark ? "#111827" : "#fff3e0",
                    padding: 14,
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: "900", color: text }}>{ride.name}</Text>
                  <Text style={{ color: subtext }}>
                    {getDisplayParkName(ride.park)} | {ride.land ?? "Park area"}
                  </Text>
                  <Text style={{ color: subtext }}>
                    Tap to jump into Rides and keep moving.
                  </Text>
                </Pressable>
              ))
            ) : uncompletedMustHits.length > 0 ? (
              nextFoodSuggestions.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    setCurrentLand("Anywhere");
                    router.push("/(tabs)/food");
                  }}
                  style={{
                    gap: 4,
                    borderRadius: 18,
                    backgroundColor: isDark ? "#111827" : "#fff3e0",
                    padding: 14,
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: "900", color: text }}>{item.name}</Text>
                  <Text style={{ color: subtext }}>
                    {item.sectionTitle} | {formatUiLabel(item.location)}
                  </Text>
                  <Text style={{ color: subtext }}>
                    Tap to jump into Food and knock out a must-have.
                  </Text>
                </Pressable>
              ))
            ) : (
              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 16, fontWeight: "900", color: text }}>You are crushing it</Text>
                <Text style={{ color: subtext }}>
                  The main rides and must-hit foods are already checked off. Use the rest of the day for repeats and surprises.
                </Text>
              </View>
            )}
          </SectionCard>

          {!ropeDropMode ? (
            <>
              <SectionCard title="Day plan" backgroundColor={card} borderColor={border} titleColor={text}>
                <Text style={{ color: text, fontWeight: "800" }}>{activeDayPlan.label}</Text>
                <Text style={{ color: subtext, lineHeight: 20 }}>{displayParkName}</Text>
                <View style={{ gap: 4 }}>
                  <Text style={{ fontSize: 16, fontWeight: "800", color: text }}>Morning</Text>
                  <Text style={{ color: subtext, lineHeight: 20 }}>{activeDayPlan.morning}</Text>
                </View>
                <View style={{ gap: 4 }}>
                  <Text style={{ fontSize: 16, fontWeight: "800", color: text }}>Midday</Text>
                  <Text style={{ color: subtext, lineHeight: 20 }}>{activeDayPlan.midday}</Text>
                </View>
                <View style={{ gap: 4 }}>
                  <Text style={{ fontSize: 16, fontWeight: "800", color: text }}>Night</Text>
                  <Text style={{ color: subtext, lineHeight: 20 }}>{activeDayPlan.night}</Text>
                </View>
              </SectionCard>

              <SectionCard title="Timed events" backgroundColor={card} borderColor={border} titleColor={text}>
                {activeDayPlan.timedEvents.map((event) => (
                  <View
                    key={event.id}
                    style={{
                      gap: 6,
                      borderRadius: 18,
                      backgroundColor: isDark ? "#111827" : "#fff3e0",
                      padding: 14,
                    }}
                  >
                    <Text style={{ fontSize: 16, fontWeight: "900", color: text }}>{event.title}</Text>
                    <Text style={{ color: text, fontWeight: "700" }}>{displayParkName} | {event.time}</Text>
                    {event.location ? <Text style={{ color: subtext }}>{event.location}</Text> : null}
                  </View>
                ))}
                {activeDayPlan.timedEvents.length === 0 ? (
                  <Text style={{ color: subtext }}>No timed events planned yet.</Text>
                ) : null}
              </SectionCard>

              <SectionCard title="Trip highlights" backgroundColor={card} borderColor={border} titleColor={text}>
                {trip.highlights.map((highlight) => (
                  <Text key={highlight} style={{ color: text, lineHeight: 21 }}>
                    - {highlight}
                  </Text>
                ))}
              </SectionCard>

              <SectionCard title="Useful stops" backgroundColor={card} borderColor={border} titleColor={text}>
                {parkTips.map((tip) => (
                  <View key={tip.id} style={{ gap: 3 }}>
                    <Text style={{ fontSize: 15, fontWeight: "800", color: text }}>
                      {formatUiLabel(tip.title)} ({formatUiLabel(tip.area)})
                    </Text>
                    <Text style={{ color: subtext, lineHeight: 20 }}>{formatUiLabel(tip.detail)}</Text>
                  </View>
                ))}
              </SectionCard>
            </>
          ) : (
            <SectionCard title="Timed events" backgroundColor={card} borderColor={border} titleColor={text}>
              {activeDayPlan.timedEvents.slice(0, 3).map((event) => (
                <View
                  key={event.id}
                  style={{
                    gap: 4,
                    borderRadius: 16,
                    backgroundColor: isDark ? "#111827" : "#fff3e0",
                    padding: 12,
                  }}
                >
                  <Text style={{ fontWeight: "900", color: text }}>{event.title}</Text>
                  <Text style={{ color: subtext }}>
                    {event.time} | {event.location ?? displayParkName}
                  </Text>
                </View>
              ))}
              {activeDayPlan.timedEvents.length === 0 ? (
                <Text style={{ color: subtext }}>No timed events planned yet.</Text>
              ) : null}
            </SectionCard>
          )}
        </View>
      </ScrollView>

      <Modal visible={editOpen} animationType="slide" transparent onRequestClose={() => setEditOpen(false)}>
        <Pressable
          onPress={() => setEditOpen(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(15, 23, 42, 0.48)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              backgroundColor: card,
              padding: 20,
              gap: 14,
            }}
          >
            <Text style={{ fontSize: 22, fontWeight: "900", color: text }}>
              Edit {activeDayPlan.label}
            </Text>
            <Text style={{ color: subtext }}>{displayParkName}</Text>

            {(["morning", "midday", "night"] as const).map((field) => (
              <View key={field} style={{ gap: 6 }}>
                <Text style={{ color: subtext, fontWeight: "800", textTransform: "capitalize" }}>{field}</Text>
                <TextInput
                  multiline
                  value={draftPlan[field]}
                  onChangeText={(value) => setDraftPlan((current) => ({ ...current, [field]: value }))}
                  placeholder={`Add ${field} plan`}
                  placeholderTextColor={subtext}
                  style={{
                    minHeight: 84,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: border,
                    backgroundColor: background,
                    color: text,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    textAlignVertical: "top",
                  }}
                />
              </View>
            ))}

            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ color: text, fontWeight: "900", fontSize: 18 }}>Timed events</Text>
                <Pressable
                  onPress={addTimedEvent}
                  style={{
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: border,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                  }}
                >
                  <Text style={{ color: text, fontWeight: "800" }}>Add event</Text>
                </Pressable>
              </View>

              {draftPlan.timedEvents.map((event) => (
                <View
                  key={event.id}
                  style={{
                    gap: 8,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: border,
                    padding: 12,
                  }}
                >
                  <TextInput
                    value={event.time}
                    onChangeText={(value) => updateTimedEvent(event.id, "time", value)}
                    placeholder="Time"
                    placeholderTextColor={subtext}
                    style={{
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: border,
                      backgroundColor: background,
                      color: text,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                    }}
                  />
                  <TextInput
                    value={event.title}
                    onChangeText={(value) => updateTimedEvent(event.id, "title", value)}
                    placeholder="Title"
                    placeholderTextColor={subtext}
                    style={{
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: border,
                      backgroundColor: background,
                      color: text,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                    }}
                  />
                  <TextInput
                    value={event.location ?? ""}
                    onChangeText={(value) => updateTimedEvent(event.id, "location", value)}
                    placeholder="Location"
                    placeholderTextColor={subtext}
                    style={{
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: border,
                      backgroundColor: background,
                      color: text,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                    }}
                  />
                  <Pressable onPress={() => removeTimedEvent(event.id)}>
                    <Text style={{ color: "#fca5a5", fontWeight: "800" }}>Delete event</Text>
                  </Pressable>
                </View>
              ))}
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                onPress={() =>
                  Alert.alert(
                    "Reset day to default",
                    `Reset ${activeDayPlan.label} back to its default plan?`,
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Reset",
                        style: "destructive",
                        onPress: () => {
                          resetDayPlanToDefault(selectedDayId);
                          setEditOpen(false);
                        },
                      },
                    ]
                  )
                }
                style={{
                  flex: 1,
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: border,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: text, fontWeight: "800" }}>Reset day</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  updateDayPlan(selectedDayId, draftPlan);
                  setEditOpen(false);
                }}
                style={{
                  flex: 1,
                  borderRadius: 18,
                  borderWidth: 2,
                  borderColor: warm,
                  backgroundColor: accent,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#fff7ed", fontWeight: "900" }}>Save</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
