import React from "react";
import { Tabs } from "expo-router";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAppState } from "@/state/app-state";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { mustHitFoodCount, ridesRemainingCount, timedTodayCount } = useAppState();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        tabBarBadgeStyle: {
          backgroundColor: "#f59e0b",
          color: "#111111",
          fontWeight: "800",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Today",
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="house.fill" color={color} />,
          tabBarBadge: timedTodayCount > 0 ? timedTodayCount : undefined,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Rides",
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="ticket.fill" color={color} />,
          tabBarBadge: ridesRemainingCount > 0 ? ridesRemainingCount : undefined,
        }}
      />
      <Tabs.Screen
        name="food"
        options={{
          title: "Food",
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="fork.knife" color={color} />,
          tabBarBadge: mustHitFoodCount > 0 ? mustHitFoodCount : undefined,
        }}
      />
      <Tabs.Screen
        name="lists"
        options={{
          title: "Lists",
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="list.bullet" color={color} />,
        }}
      />
    </Tabs>
  );
}
