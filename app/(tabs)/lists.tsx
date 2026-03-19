import React from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ListChecklist } from "@/components/list-checklist";
import { DisneyTheme } from "@/constants/disney-theme";
import { type ListCategory } from "@/data/disneyTrip";
import { useAppState } from "@/state/app-state";

const listConfigs: { category: ListCategory; title: string; subtitle: string }[] = [
  { category: "packing", title: "Packing list", subtitle: "Core things to have packed before you leave." },
  { category: "stroller", title: "Stroller kit", subtitle: "Stuff that keeps the day easier when the park gets long." },
  { category: "snacks", title: "Snacks", subtitle: "Quick extras for the bag before you hit the park." },
  { category: "buy", title: "Buy before we go", subtitle: "Things worth grabbing ahead of time instead of paying park prices." },
];

export default function ListsScreen() {
  const isDark = useColorScheme() === "dark";
  const { addListItem, deleteListItem, lists, toggleListItem } = useAppState();

  const theme = isDark ? DisneyTheme.dark : DisneyTheme.light;
  const { headerBg, headerText, headerSubtext, card, border, text, subtext } = theme;

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: "transparent" }}>
      <ScrollView
        style={{ backgroundColor: "transparent" }}
        stickyHeaderIndices={[0]}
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
          <Text style={{ fontSize: 14, fontWeight: "800", color: headerSubtext }}>Lists</Text>
          <Text style={{ fontSize: 20, fontWeight: "900", color: headerText }}>Trip checklists</Text>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 14, paddingTop: 14 }}>
          {listConfigs.map(({ category, title, subtitle }) => (
            <ListChecklist
              key={category}
              title={title}
              subtitle={subtitle}
              items={lists[category]}
              backgroundColor={card}
              borderColor={border}
              textColor={text}
              subtextColor={subtext}
              category={category}
              onAdd={addListItem}
              onToggle={toggleListItem}
              onDelete={deleteListItem}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
