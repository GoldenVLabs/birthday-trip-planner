import React from "react";
import { Pressable, Text } from "react-native";

export function FilterChip({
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
