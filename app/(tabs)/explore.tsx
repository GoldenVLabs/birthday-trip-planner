import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DisneyTheme } from "@/constants/disney-theme";
import { ItemMemoryModal } from "@/components/item-memory-modal";
import { openLocationWithFallback } from "@/components/location-actions";
import { FilterChip } from "@/components/ui/filter-chip";
import { CHILD_ID, CHILD_NAME, COMPANION_2_NAME } from "@/constants/trip-config";
import { getDisplayParkName, getLightningLaneLabel, getRideId, trip, type Profile, type Ride } from "@/data/disneyTrip";
import { useAppState } from "@/state/app-state";

function buildRideMapsQuery(rideName: string, park: string, land?: string) {
  return encodeURIComponent(
    `${rideName}, ${land ?? park}, ${park === "DCA" ? "Disney California Adventure Park" : "Disneyland Park"}, Anaheim CA`
  );
}

function formatTimeLabel(value?: string) {
  if (!value) return null;
  return value === "midday" ? "Best: midday" : `Best: ${value}`;
}

function getRideDescription(ride: Ride) {
  const location = ride.land ? `${ride.land} in ${ride.park}` : ride.park;
  const requirement = ride.minInches === 0 ? "any height" : `${ride.minInches} inch minimum`;
  const note = ride.note ? ` ${ride.note}` : "";
  return `${ride.name} is located in ${location} with a ${requirement}.${note}`;
}

function getRideRecommendation(ride: Ride) {
  if (ride.why) return ride.why;
  if (ride.name.includes("Star Wars") || ride.name.includes("Millennium Falcon")) {
    return `A strong match for ${CHILD_NAME} because Star Wars is one of the headliner themes for this trip.`;
  }
  if (ride.minInches === 0) {
    return "Easy win because there is no height pressure and the whole group can ride together.";
  }
  if (ride.minInches === trip.childHeightInches) {
    return `Special pick because ${CHILD_NAME} is exactly tall enough for it on this birthday trip.`;
  }
  if (ride.note) return ride.note;
  return `Recommended because it fits ${CHILD_NAME}'s height and matches the priority ride list you already built.`;
}

function getGroupSummary(profiles: Profile[], selectedIds: string[]) {
  if (selectedIds.length === profiles.length) return "Everyone";
  return profiles
    .filter((profile) => selectedIds.includes(profile.id))
    .map((profile) => profile.name)
    .join(" + ");
}

export default function RidesScreen() {
  const isDark = useColorScheme() === "dark";
  const {
    completedRides,
    currentTimeSegment,
    getRideGroupClassification,
    itemNotes,
    itemPhotos,
    profiles,
    resetForTomorrow,
    rideFilters,
    selectedProfileIds,
    setItemNote,
    setItemPhoto,
    setProfilesSelected,
    removeItemPhoto,
    setRideGroupBy,
    setRideHeightFilter,
    setRideHideCompleted,
    setRidePark,
    setRideSearchQuery,
    setRideSortMode,
    setRideWorksForSelectedGroupOnly,
    toggleRideComplete,
    updateProfileHeight,
    visibleRides,
  } = useAppState();

  const theme = isDark ? DisneyTheme.dark : DisneyTheme.light;
  const { headerBg, headerText, headerSubtext, card, border, text, subtext, itemBg, accent, warm, cta, ctaBorder } = theme;

  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);
  const [editingRide, setEditingRide] = useState<Ride | null>(null);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [profileHeightDraft, setProfileHeightDraft] = useState("");
  const [profileUnknown, setProfileUnknown] = useState(false);

  const childProfile = profiles.find((profile) => profile.id === CHILD_ID);
  const childHeightLabel =
    childProfile?.heightInInches == null ? "unknown height" : `${childProfile.heightInInches} inches tall`;

  const parsedProfileHeight = profileHeightDraft.trim() ? Number(profileHeightDraft.trim()) : null;
  const profileHeightIsValid =
    profileUnknown ||
    profileHeightDraft.trim() === "" ||
    (parsedProfileHeight !== null && Number.isInteger(parsedProfileHeight) && parsedProfileHeight >= 24 && parsedProfileHeight <= 84);

  const activeFilterCount =
    (rideFilters.park === "All" ? 0 : 1) +
    (rideFilters.heightFilter === "all" ? 0 : 1) +
    (rideFilters.groupBy === "list" ? 0 : 1) +
    (rideFilters.worksForSelectedGroupOnly ? 1 : 0) +
    (rideFilters.hideCompleted ? 1 : 0) +
    (rideFilters.searchQuery ? 1 : 0) +
    (rideFilters.sortMode === "best-time" ? 1 : 0);

  const totals = useMemo(() => {
    const total = visibleRides.length;
    const done = visibleRides.filter((ride) => completedRides[getRideId(ride)]).length;
    const anyHeight = visibleRides.filter((ride) => ride.minInches === 0).length;

    return { total, done, anyHeight };
  }, [completedRides, visibleRides]);

  const groupedRides = useMemo(() => {
    if (rideFilters.groupBy === "list") {
      return [{ id: "all-rides", title: "All rides", rides: visibleRides }];
    }

    const map = new Map<string, Ride[]>();

    visibleRides.forEach((ride) => {
      const groupTitle = `${getDisplayParkName(ride.park)} | ${ride.land ?? "Park area"}`;
      map.set(groupTitle, [...(map.get(groupTitle) ?? []), ride]);
    });

    return Array.from(map.entries()).map(([title, rideList]) => ({
      id: title,
      title,
      rides: rideList,
    }));
  }, [rideFilters.groupBy, visibleRides]);

  const openMaps = async (ride: Ride) => {
    const label = `${ride.name} ${ride.land ?? ride.park}`;
    const query = buildRideMapsQuery(ride.name, ride.park, ride.land);
    await openLocationWithFallback(label, `https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  const selectAllProfiles = () => {
    setProfilesSelected(profiles.map((profile) => profile.id));
  };

  const toggleProfile = (profileId: string) => {
    if (selectedProfileIds.includes(profileId)) {
      setProfilesSelected(selectedProfileIds.filter((id) => id !== profileId));
      return;
    }

    setProfilesSelected([...selectedProfileIds, profileId]);
  };

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: "transparent" }}>
      <ScrollView
        style={{ backgroundColor: "transparent" }}
        stickyHeaderIndices={[0, 2]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        <View
          style={{
            backgroundColor: headerBg,
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 12,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "800", color: headerSubtext }}>Rides</Text>
          <Text style={{ fontSize: 20, fontWeight: "900", color: headerText }}>
            Done {totals.done} / {totals.total}
          </Text>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 18 }}>
          <View
            style={{
              gap: 6,
              borderRadius: 24,
              backgroundColor: card,
              borderWidth: 1,
              borderColor: border,
              padding: 16,
            }}
          >
            <Text style={{ fontSize: 24, fontWeight: "900", color: text }}>Ride checklist</Text>
            <Text style={{ color: subtext, lineHeight: 20 }}>
              Group: {getGroupSummary(profiles, selectedProfileIds)} | Best time right now: {currentTimeSegment}
            </Text>
            <Text style={{ color: subtext, lineHeight: 20 }}>
              {CHILD_NAME} is {childHeightLabel}. {COMPANION_2_NAME} and Adults are treated as companions, so height only blocks profiles with real height values.
            </Text>
            <Text style={{ color: text, fontWeight: "800" }}>Any height rides {totals.anyHeight}</Text>
          </View>
        </View>

        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 12,
            gap: 10,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 13, fontWeight: "800", color: subtext }}>Shape the ride list</Text>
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
            value={rideFilters.searchQuery}
            onChangeText={setRideSearchQuery}
            placeholder="Search rides"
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
              label="Group"
              active={groupModalOpen}
              onPress={() => setGroupModalOpen(true)}
              activeColor={accent}
              backgroundColor={card}
              borderColor={border}
              textColor={text}
            />
            <FilterChip
              label="Works for selected group"
              active={rideFilters.worksForSelectedGroupOnly}
              onPress={() => setRideWorksForSelectedGroupOnly(!rideFilters.worksForSelectedGroupOnly)}
              activeColor={accent}
              backgroundColor={card}
              borderColor={border}
              textColor={text}
            />
            <FilterChip
              label="Hide completed"
              active={rideFilters.hideCompleted}
              onPress={() => setRideHideCompleted(!rideFilters.hideCompleted)}
              activeColor={accent}
              backgroundColor={card}
              borderColor={border}
              textColor={text}
            />
            <FilterChip
              label={rideFilters.sortMode === "best-time" ? "Best time (now)" : "Default order"}
              active={rideFilters.sortMode === "best-time"}
              onPress={() => setRideSortMode(rideFilters.sortMode === "best-time" ? "default" : "best-time")}
              activeColor={accent}
              backgroundColor={card}
              borderColor={border}
              textColor={text}
            />
            <FilterChip label="All parks" active={rideFilters.park === "All"} onPress={() => setRidePark("All")} activeColor={warm} backgroundColor={card} borderColor={border} textColor={text} />
            <FilterChip label="Disneyland" active={rideFilters.park === "Disneyland"} onPress={() => setRidePark("Disneyland")} activeColor={warm} backgroundColor={card} borderColor={border} textColor={text} />
            <FilterChip label="California Adventure" active={rideFilters.park === "DCA"} onPress={() => setRidePark("DCA")} activeColor={warm} backgroundColor={card} borderColor={border} textColor={text} />
            <FilterChip label="All listed rides" active={rideFilters.heightFilter === "all"} onPress={() => setRideHeightFilter("all")} activeColor={warm} backgroundColor={card} borderColor={border} textColor={text} />
            <FilterChip label={`${CHILD_NAME} can ride`} active={rideFilters.heightFilter === "child"} onPress={() => setRideHeightFilter("child")} activeColor={warm} backgroundColor={card} borderColor={border} textColor={text} />
            <FilterChip label="Any height only" active={rideFilters.heightFilter === "any"} onPress={() => setRideHeightFilter("any")} activeColor={warm} backgroundColor={card} borderColor={border} textColor={text} />
            <FilterChip label="Single list" active={rideFilters.groupBy === "list"} onPress={() => setRideGroupBy("list")} activeColor={accent} backgroundColor={card} borderColor={border} textColor={text} />
            <FilterChip label="By land" active={rideFilters.groupBy === "land"} onPress={() => setRideGroupBy("land")} activeColor={accent} backgroundColor={card} borderColor={border} textColor={text} />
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
          {groupedRides.length === 0 ? (
            <View
              style={{
                borderRadius: 24,
                borderWidth: 1,
                borderColor: border,
                backgroundColor: card,
                padding: 18,
              }}
            >
              <Text style={{ color: subtext }}>No rides match the current filters.</Text>
            </View>
          ) : null}

          {groupedRides.map((group) => (
            <View key={group.id} style={{ gap: 10 }}>
              {rideFilters.groupBy === "land" ? (
                <Text style={{ fontSize: 16, fontWeight: "900", color: text }}>{group.title}</Text>
              ) : null}

              {group.rides.map((ride) => {
                const rideId = getRideId(ride);
                const done = !!completedRides[rideId];
                const noteKey = `ride:${rideId}`;
                const note = itemNotes[noteKey] ?? "";
                const photo = itemPhotos[noteKey];
                const groupStatus = getRideGroupClassification(ride);
                const bestTimeLabel = formatTimeLabel(ride.bestTime);

                return (
                  <Pressable
                    key={rideId}
                    onPress={() => toggleRideComplete(rideId)}
                    onLongPress={() => setEditingRide(ride)}
                    style={{
                      borderRadius: 22,
                      borderWidth: 1,
                      borderColor: done ? accent : border,
                      backgroundColor: card,
                      padding: 14,
                      opacity: done ? 0.82 : 1,
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 12,
                          borderWidth: 2,
                          borderColor: done ? accent : border,
                          backgroundColor: done ? accent : "transparent",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {done ? <Text style={{ color: "#fff", fontWeight: "900", fontSize: 16 }}>X</Text> : null}
                      </View>

                      <View style={{ flex: 1, gap: 4 }}>
                        <Text
                          style={{
                            fontSize: 17,
                            fontWeight: "900",
                            color: text,
                            textDecorationLine: done ? "line-through" : "none",
                          }}
                        >
                          {ride.name}
                        </Text>
                        <Text numberOfLines={1} style={{ color: subtext }}>
                          {[ride.land, getDisplayParkName(ride.park)].filter(Boolean).join(" | ")}
                        </Text>
                        {ride.why ? (
                          <Text numberOfLines={1} style={{ color: subtext }}>
                            Why: {ride.why}
                          </Text>
                        ) : null}
                        {note ? (
                          <Text numberOfLines={1} style={{ color: subtext }}>
                            Note: {note}
                          </Text>
                        ) : null}

                        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 2 }}>
                          <View
                            style={{
                              borderRadius: 999,
                              backgroundColor: itemBg,
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                            }}
                          >
                            <Text style={{ color: text, fontSize: 12, fontWeight: "800" }}>
                              {ride.minInches === 0 ? "Any height" : `${ride.minInches}" minimum`}
                            </Text>
                          </View>
                          {bestTimeLabel ? (
                            <View
                              style={{
                                borderRadius: 999,
                                backgroundColor: itemBg,
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                              }}
                            >
                              <Text style={{ color: text, fontSize: 12, fontWeight: "800" }}>{bestTimeLabel}</Text>
                            </View>
                          ) : null}
                          {getLightningLaneLabel(ride.llType) ? (
                            <View
                              style={{
                                borderRadius: 999,
                                backgroundColor: ride.llType === "single-pass"
                                  ? (isDark ? "#0D2B6E" : "#DBEAFE")
                                  : (isDark ? "#2D1B5E" : "#EDE9FE"),
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 12,
                                  fontWeight: "800",
                                  color: ride.llType === "single-pass"
                                    ? (isDark ? "#93C5FD" : "#0057A8")
                                    : (isDark ? "#C4B5FD" : "#6B3FA0"),
                                }}
                              >
                                {getLightningLaneLabel(ride.llType)}
                              </Text>
                            </View>
                          ) : null}
                          {!rideFilters.worksForSelectedGroupOnly && groupStatus.everyoneCanRide ? (
                            <View
                              style={{
                                borderRadius: 999,
                                backgroundColor: warm,
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                              }}
                            >
                              <Text style={{ color: "#1A1A2E", fontSize: 12, fontWeight: "800" }}>Everyone can ride</Text>
                            </View>
                          ) : null}
                          {!rideFilters.worksForSelectedGroupOnly && groupStatus.splitRideOption ? (
                            <View
                              style={{
                                borderRadius: 999,
                                backgroundColor: "#fee2e2",
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                              }}
                            >
                              <Text style={{ color: "#991b1b", fontSize: 12, fontWeight: "800" }}>Split ride</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>

                      <View style={{ gap: 8, alignItems: "center" }}>
                        {photo ? (
                          <Image source={{ uri: photo }} contentFit="cover" style={{ width: 46, height: 46, borderRadius: 12 }} />
                        ) : null}
                        <Pressable
                          onPress={() => setSelectedRide(ride)}
                          hitSlop={8}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <MaterialIcons name="info-outline" size={20} color={text} />
                        </Pressable>
                        <Pressable
                          onPress={() => openMaps(ride)}
                          hitSlop={8}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <MaterialIcons name="place" size={20} color={text} />
                        </Pressable>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={groupModalOpen} animationType="slide" transparent onRequestClose={() => setGroupModalOpen(false)}>
        <Pressable
          onPress={() => setGroupModalOpen(false)}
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
            <Text style={{ fontSize: 22, fontWeight: "900", color: text }}>Group</Text>
            {profiles.map((profile) => {
              const active = selectedProfileIds.includes(profile.id);
              return (
                <View
                  key={profile.id}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: border,
                    padding: 14,
                  }}
                >
                  <Pressable
                    onPress={() => toggleProfile(profile.id)}
                    style={{
                      flex: 1,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <View
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        borderWidth: 2,
                        borderColor: active ? accent : border,
                        backgroundColor: active ? accent : "transparent",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {active ? <Text style={{ color: "#fff", fontWeight: "900" }}>X</Text> : null}
                    </View>
                    <View>
                      <Text style={{ color: text, fontWeight: "800" }}>{profile.name}</Text>
                      <Text style={{ color: subtext }}>
                        {profile.heightInInches == null ? "No height filter limit" : `${profile.heightInInches} inches`}
                      </Text>
                    </View>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      console.log("Edit profile tap", profile.id);
                      setEditingProfile(profile);
                      setProfileUnknown(profile.heightInInches == null);
                      setProfileHeightDraft(profile.heightInInches == null ? "" : String(profile.heightInInches));
                    }}
                    hitSlop={10}
                    style={{
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: border,
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                    }}
                  >
                    <Text style={{ color: text, fontWeight: "800" }}>Edit</Text>
                  </Pressable>
                </View>
              );
            })}

            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                onPress={selectAllProfiles}
                style={{
                  flex: 1,
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: border,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: text, fontWeight: "800" }}>Select All</Text>
              </Pressable>
              <Pressable
                onPress={() => setProfilesSelected([])}
                style={{
                  flex: 1,
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: border,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: text, fontWeight: "800" }}>Clear</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={() => setGroupModalOpen(false)}
              style={{
                borderRadius: 18,
                borderWidth: 2,
                borderColor: ctaBorder,
                backgroundColor: cta,
                paddingVertical: 14,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#FFF9F0", fontWeight: "900" }}>Done</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={!!editingProfile}
        animationType="slide"
        transparent
        onRequestClose={() => setEditingProfile(null)}
      >
        <Pressable
          onPress={() => setEditingProfile(null)}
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
            {editingProfile ? (
              <>
                <Text style={{ fontSize: 22, fontWeight: "900", color: text }}>Edit profile</Text>
                <View style={{ gap: 6 }}>
                  <Text style={{ color: subtext, fontWeight: "800" }}>Name</Text>
                  <Text style={{ color: text, fontSize: 17, fontWeight: "800" }}>{editingProfile.name}</Text>
                </View>

                <View style={{ gap: 6 }}>
                  <Text style={{ color: subtext, fontWeight: "800" }}>Height in inches</Text>
                  <TextInput
                    value={profileHeightDraft}
                    onChangeText={(value) => {
                      setProfileUnknown(false);
                      setProfileHeightDraft(value.replace(/[^0-9]/g, ""));
                    }}
                    keyboardType="number-pad"
                    placeholder="Enter height"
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
                  {!profileHeightIsValid ? (
                    <Text style={{ color: "#fca5a5" }}>Use a whole number from 24 to 84 inches.</Text>
                  ) : null}
                </View>

                <Pressable
                  onPress={() => {
                    setProfileUnknown(true);
                    setProfileHeightDraft("");
                  }}
                  style={{
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: profileUnknown ? accent : border,
                    backgroundColor: profileUnknown ? accent : "transparent",
                    paddingVertical: 12,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: profileUnknown ? "#fff" : text, fontWeight: "800" }}>Set to Unknown</Text>
                </Pressable>

                <View style={{ flexDirection: "row", gap: 10 }}>
                  <Pressable
                    onPress={() => setEditingProfile(null)}
                    style={{
                      flex: 1,
                      borderRadius: 18,
                      borderWidth: 1,
                      borderColor: border,
                      paddingVertical: 12,
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ color: text, fontWeight: "800" }}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    disabled={!profileHeightIsValid}
                    onPress={() => {
                      if (!profileUnknown && profileHeightDraft.trim() !== "" && !profileHeightIsValid) {
                        Alert.alert("Invalid height", "Use a whole number from 24 to 84 inches.");
                        return;
                      }

                      updateProfileHeight(
                        editingProfile.id,
                        profileUnknown || profileHeightDraft.trim() === "" ? null : parsedProfileHeight
                      );
                      setEditingProfile(null);
                    }}
                    style={{
                      flex: 1,
                      borderRadius: 18,
                      borderWidth: 2,
                      borderColor: warm,
                      backgroundColor: profileHeightIsValid ? accent : border,
                      paddingVertical: 12,
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ color: "#fff7ed", fontWeight: "900" }}>Save</Text>
                  </Pressable>
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={!!selectedRide}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedRide(null)}
      >
        <Pressable
          onPress={() => setSelectedRide(null)}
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
            {selectedRide ? (
              <>
                <Text style={{ fontSize: 22, fontWeight: "900", color: text }}>{selectedRide.name}</Text>
                <Text style={{ color: subtext }}>
                  {[selectedRide.land, getDisplayParkName(selectedRide.park)].filter(Boolean).join(" | ")}
                </Text>
                {itemPhotos[`ride:${selectedRide.id}`] ? (
                  <Image
                    source={{ uri: itemPhotos[`ride:${selectedRide.id}`] }}
                    contentFit="cover"
                    style={{ width: "100%", height: 180, borderRadius: 20 }}
                  />
                ) : null}

                <View style={{ gap: 6 }}>
                  <Text style={{ color: subtext, fontWeight: "800" }}>Description</Text>
                  <Text style={{ color: text, lineHeight: 21 }}>{getRideDescription(selectedRide)}</Text>
                </View>

                <View style={{ gap: 6 }}>
                  <Text style={{ color: subtext, fontWeight: "800" }}>Height requirement</Text>
                  <Text style={{ color: text, lineHeight: 21 }}>
                    {selectedRide.minInches === 0
                      ? "Any height"
                      : `${selectedRide.minInches} inches minimum`}
                  </Text>
                </View>

                <View style={{ gap: 6 }}>
                  <Text style={{ color: subtext, fontWeight: "800" }}>Why it is here</Text>
                  <Text style={{ color: text, lineHeight: 21 }}>{getRideRecommendation(selectedRide)}</Text>
                </View>

                {itemNotes[`ride:${selectedRide.id}`] ? (
                  <View style={{ gap: 6 }}>
                    <Text style={{ color: subtext, fontWeight: "800" }}>Saved note</Text>
                    <Text style={{ color: text, lineHeight: 21 }}>{itemNotes[`ride:${selectedRide.id}`]}</Text>
                  </View>
                ) : null}

                <Pressable
                  onPress={() => openMaps(selectedRide)}
                  style={{
                    borderRadius: 18,
                    borderWidth: 2,
                    borderColor: warm,
                    backgroundColor: accent,
                    paddingVertical: 14,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: "#fff7ed", fontWeight: "900" }}>Open in Maps</Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setEditingRide(selectedRide);
                    setSelectedRide(null);
                  }}
                  style={{
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: border,
                    paddingVertical: 12,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: text, fontWeight: "800" }}>Add note or photo</Text>
                </Pressable>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      <ItemMemoryModal
        visible={!!editingRide}
        title={editingRide ? `Memories for ${editingRide.name}` : "Memories"}
        note={editingRide ? itemNotes[`ride:${editingRide.id}`] ?? "" : ""}
        photoUri={editingRide ? itemPhotos[`ride:${editingRide.id}`] : undefined}
        backgroundColor="rgba(15, 23, 42, 0.48)"
        cardColor={card}
        borderColor={border}
        textColor={text}
        subtextColor={subtext}
        onClose={() => setEditingRide(null)}
        onSaveNote={(value) => {
          if (editingRide) {
            setItemNote(`ride:${editingRide.id}`, value);
          }
        }}
        onSavePhoto={(value) => {
          if (editingRide) {
            setItemPhoto(`ride:${editingRide.id}`, value);
          }
        }}
        onRemovePhoto={() => {
          if (editingRide) {
            removeItemPhoto(`ride:${editingRide.id}`);
          }
        }}
      />
    </SafeAreaView>
  );
}
