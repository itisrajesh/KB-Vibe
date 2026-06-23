import { Tabs, router, usePathname } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useRef } from "react";
import { PanResponder, StyleSheet, View } from "react-native";
import { NavProvider } from "@/context/NavContext";
import { NavigationDrawer } from "@/components/NavigationDrawer";

const SWIPE_THRESHOLD = 60;
const SWIPE_MAX_VERTICAL = 40;

const ROUTES = ["/(tabs)/", "/(tabs)/settings"] as const;

function SwipeContainer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > 12 && Math.abs(gs.dy) < SWIPE_MAX_VERTICAL,
      onPanResponderRelease: (_, gs) => {
        const isNotes = pathname === "/" || pathname === "/index" || pathname === "/(tabs)/";
        const isSettings = pathname.includes("settings");

        if (gs.dx < -SWIPE_THRESHOLD && isNotes) {
          // swipe left → settings
          router.navigate("/(tabs)/settings");
        } else if (gs.dx > SWIPE_THRESHOLD && isSettings) {
          // swipe right → notes
          router.navigate("/(tabs)/");
        } else if (gs.dx > SWIPE_THRESHOLD * 0.7 && !isNotes) {
          // swipe right from anywhere → open drawer via nav context won't work here,
          // just go to notes
          router.navigate("/(tabs)/");
        }
      },
    })
  ).current;

  return (
    <View style={{ flex: 1 }} {...panResponder.panHandlers}>
      {children}
    </View>
  );
}

export default function TabLayout() {
  return (
    <NavProvider>
      <SwipeContainer>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: { display: "none" },
          }}
        >
          <Tabs.Screen name="index" options={{ title: "Notes" }} />
          <Tabs.Screen name="settings" options={{ title: "Settings" }} />
        </Tabs>
        <NavigationDrawer />
      </SwipeContainer>
    </NavProvider>
  );
}
