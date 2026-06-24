import { Feather } from "@expo/vector-icons";
import { Tabs, router, usePathname } from "expo-router";
import React, { useEffect, useRef } from "react";
import { PanResponder, StyleSheet, View } from "react-native";
import { NavigationDrawer } from "@/components/NavigationDrawer";
import { NavProvider, useNav } from "@/context/NavContext";

const SWIPE_THRESHOLD = 55;
const SWIPE_MAX_VERTICAL = 50;

function SwipeContainer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { openDrawer, closeDrawer, drawerOpen } = useNav();

  // Use refs so the PanResponder closure (created once) always sees current values
  const stateRef = useRef({ pathname, openDrawer, closeDrawer, drawerOpen });
  useEffect(() => {
    stateRef.current = { pathname, openDrawer, closeDrawer, drawerOpen };
  }, [pathname, openDrawer, closeDrawer, drawerOpen]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > 10 && Math.abs(gs.dy) < SWIPE_MAX_VERTICAL,

      onPanResponderRelease: (_, gs) => {
        const { pathname: p, openDrawer: open, closeDrawer: close, drawerOpen: isOpen } = stateRef.current;
        const isNotes = p === "/" || p === "/index" || p === "/(tabs)/";
        const isSettings = p.includes("settings");

        if (isOpen) {
          // Swipe left while drawer open → close it
          if (gs.dx < -SWIPE_THRESHOLD * 0.6) {
            close();
          }
          return;
        }

        if (gs.dx > SWIPE_THRESHOLD && isNotes) {
          // Swipe right on notes → open drawer
          open();
        } else if (gs.dx < -SWIPE_THRESHOLD && isNotes) {
          // Swipe left on notes → go to settings
          router.navigate("/(tabs)/settings");
        } else if (gs.dx > SWIPE_THRESHOLD && isSettings) {
          // Swipe right on settings → back to notes
          router.navigate("/(tabs)/");
        }
      },
    })
  ).current;

  return (
    <View style={styles.flex} {...panResponder.panHandlers}>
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
