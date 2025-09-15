// app/(tabs)/_layout.tsx
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform, View, useColorScheme } from "react-native";

export default function TabsLayout() {
  const scheme = useColorScheme();
  const ACTIVE = "#10B981";   // emerald
  const INACTIVE = "#A1A1AA"; // zinc-400-ish
  const BG = scheme === "dark" ? "#0B1220" : "#FFFFFF";
  const SHADOW = { shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } };

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: ACTIVE,
        tabBarInactiveTintColor: INACTIVE,
        tabBarStyle: {
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 16,
          height: 60,
          borderRadius: 24,
          backgroundColor: BG,
          borderTopWidth: 0,
          paddingTop: 6,
          paddingBottom: Platform.OS === "ios" ? 8 : 6,
          elevation: 12,
          ...(Platform.OS === "ios" ? SHADOW : {}),
        },
        tabBarIcon: ({ color, focused }) => {
          const name =
            route.name === "events"   ? (focused ? "calendar"  : "calendar-outline") :
            route.name === "schedule" ? (focused ? "time"      : "time-outline") :
            route.name === "news"     ? (focused ? "newspaper" : "newspaper-outline") :
                                        (focused ? "person"    : "person-outline");
          return (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <Ionicons name={name as any} size={22} color={color} />
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  marginTop: 4,
                  backgroundColor: focused ? ACTIVE : "transparent",
                }}
              />
            </View>
          );
        },
      })}
    >
      <Tabs.Screen name="events"   options={{ title: "Events" }} />
      <Tabs.Screen name="schedule" options={{ title: "Schedule" }} />
      <Tabs.Screen name="news"     options={{ title: "News" }} />
      <Tabs.Screen name="profile"  options={{ title: "Profile" }} />
    </Tabs>
  );
}
