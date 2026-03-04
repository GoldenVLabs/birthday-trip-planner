import React from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ListChecklist } from "@/components/list-checklist";
import { useAppState } from "@/state/app-state";

export default function ListsScreen() {
  const isDark = useColorScheme() === "dark";
  const { addListItem, deleteListItem, lists, toggleListItem } = useAppState();

  const background = isDark ? "#111827" : "#fff8ef";
  const card = isDark ? "#1f2937" : "#fffdf8";
  const border = isDark ? "#374151" : "#ead7bf";
  const text = isDark ? "#f9fafb" : "#1f2937";
  const subtext = isDark ? "#d1d5db" : "#6b7280";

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
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "800", color: subtext }}>Lists</Text>
          <Text style={{ fontSize: 20, fontWeight: "900", color: text }}>Trip checklists</Text>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 14 }}>
          <ListChecklist
            title="Packing list"
            subtitle="Core things to have packed before you leave."
            items={lists.packing}
            backgroundColor={card}
            borderColor={border}
            textColor={text}
            subtextColor={subtext}
            category="packing"
            onAdd={addListItem}
            onToggle={toggleListItem}
            onDelete={deleteListItem}
          />

          <ListChecklist
            title="Stroller kit"
            subtitle="Stuff that keeps the day easier when the park gets long."
            items={lists.stroller}
            backgroundColor={card}
            borderColor={border}
            textColor={text}
            subtextColor={subtext}
            category="stroller"
            onAdd={addListItem}
            onToggle={toggleListItem}
            onDelete={deleteListItem}
          />

          <ListChecklist
            title="Snacks"
            subtitle="Quick extras for the bag before you hit the park."
            items={lists.snacks}
            backgroundColor={card}
            borderColor={border}
            textColor={text}
            subtextColor={subtext}
            category="snacks"
            onAdd={addListItem}
            onToggle={toggleListItem}
            onDelete={deleteListItem}
          />

          <ListChecklist
            title="Buy before we go"
            subtitle="Things worth grabbing ahead of time instead of paying park prices."
            items={lists.buy}
            backgroundColor={card}
            borderColor={border}
            textColor={text}
            subtextColor={subtext}
            category="buy"
            onAdd={addListItem}
            onToggle={toggleListItem}
            onDelete={deleteListItem}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
