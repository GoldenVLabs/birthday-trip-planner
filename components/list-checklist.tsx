import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React, { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import type { ListCategory, TripListItem } from "@/data/disneyTrip";

type ListChecklistProps = {
  title: string;
  subtitle: string;
  items: TripListItem[];
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  subtextColor: string;
  category: ListCategory;
  onAdd: (category: ListCategory, label: string) => void;
  onToggle: (category: ListCategory, itemId: string) => void;
  onDelete: (category: ListCategory, itemId: string) => void;
};

export function ListChecklist({
  title,
  subtitle,
  items,
  backgroundColor,
  borderColor,
  textColor,
  subtextColor,
  category,
  onAdd,
  onToggle,
  onDelete,
}: ListChecklistProps) {
  const [draft, setDraft] = useState("");

  const submit = () => {
    if (!draft.trim()) {
      return;
    }

    onAdd(category, draft);
    setDraft("");
  };

  return (
    <View
      style={{
        gap: 12,
        borderRadius: 24,
        borderWidth: 1,
        borderColor,
        backgroundColor,
        padding: 18,
      }}
    >
      <View style={{ gap: 3 }}>
        <Text style={{ fontSize: 19, fontWeight: "900", color: textColor }}>{title}</Text>
        <Text style={{ color: subtextColor }}>{subtitle}</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Add an item"
          placeholderTextColor={subtextColor}
          style={{
            flex: 1,
            borderRadius: 16,
            borderWidth: 1,
            borderColor,
            color: textColor,
            paddingHorizontal: 14,
            paddingVertical: 12,
          }}
          onSubmitEditing={submit}
          returnKeyType="done"
        />
        <Pressable
          onPress={submit}
          style={{
            borderRadius: 16,
            backgroundColor: "#E4002B",
            borderWidth: 1,
            borderColor: "#FFC72C",
            paddingHorizontal: 14,
            paddingVertical: 12,
          }}
        >
          <Text style={{ color: "#fff7ed", fontWeight: "900" }}>Add</Text>
        </Pressable>
      </View>

      <View style={{ gap: 10 }}>
        {items.map((item) => (
          <View
            key={item.id}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              borderRadius: 18,
              borderWidth: 1,
              borderColor,
              backgroundColor: backgroundColor,
              padding: 14,
            }}
          >
            <Pressable
              onPress={() => onToggle(category, item.id)}
              hitSlop={8}
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                borderWidth: 2,
                borderColor: item.completed ? "#E4002B" : borderColor,
                backgroundColor: item.completed ? "#E4002B" : "transparent",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {item.completed ? <Text style={{ color: "#fff", fontWeight: "900" }}>X</Text> : null}
            </Pressable>

            <Text
              style={{
                flex: 1,
                color: textColor,
                fontSize: 15,
                fontWeight: "700",
                textDecorationLine: item.completed ? "line-through" : "none",
                opacity: item.completed ? 0.75 : 1,
              }}
            >
              {item.label}
            </Text>

            <Pressable onPress={() => onDelete(category, item.id)} hitSlop={8}>
              <MaterialIcons name="delete-outline" size={22} color={subtextColor} />
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
}
