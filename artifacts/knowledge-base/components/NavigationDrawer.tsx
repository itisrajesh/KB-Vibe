import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, usePathname } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNav } from "@/context/NavContext";
import { useColors } from "@/hooks/useColors";

const DRAWER_WIDTH = 260;
const { width: SCREEN_WIDTH } = Dimensions.get("window");

const NAV_ITEMS = [
  { label: "Notes", route: "/(tabs)/", icon: "book-open" },
  { label: "Settings", route: "/(tabs)/settings", icon: "settings" },
] as const;

export function NavigationDrawer() {
  const { drawerOpen, closeDrawer } = useNav();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: drawerOpen ? 0 : -DRAWER_WIDTH,
        useNativeDriver: true,
        stiffness: 280,
        damping: 28,
        mass: 0.8,
      }),
      Animated.timing(backdropAnim, {
        toValue: drawerOpen ? 1 : 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [drawerOpen]);

  if (!drawerOpen) return null;

  const isActive = (route: string) => {
    if (route === "/(tabs)/") return pathname === "/" || pathname === "/index";
    return pathname.includes("settings");
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Backdrop */}
      <Animated.View
        style={[styles.backdrop, { opacity: backdropAnim }]}
        pointerEvents={drawerOpen ? "auto" : "none"}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={closeDrawer} />
      </Animated.View>

      {/* Drawer panel */}
      <Animated.View
        style={[
          styles.drawer,
          {
            backgroundColor: colors.card,
            borderRightColor: colors.border,
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + 24,
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        {/* Close button */}
        <View style={styles.drawerHeader}>
          <View style={[styles.appIcon, { backgroundColor: `${colors.primary}15` }]}>
            <Feather name="book" size={20} color={colors.primary} />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>
            Knowledge Base
          </Text>
          <TouchableOpacity
            onPress={closeDrawer}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather name="x" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* Nav items */}
        <View style={styles.navList}>
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.route);
            return (
              <TouchableOpacity
                key={item.route}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  closeDrawer();
                  setTimeout(() => router.navigate(item.route as any), 50);
                }}
                style={[
                  styles.navItem,
                  active && { backgroundColor: `${colors.primary}12` },
                ]}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.navIcon,
                    {
                      backgroundColor: active
                        ? `${colors.primary}20`
                        : colors.secondary,
                    },
                  ]}
                >
                  <Feather
                    name={item.icon as any}
                    size={18}
                    color={active ? colors.primary : colors.mutedForeground}
                  />
                </View>
                <Text
                  style={[
                    styles.navLabel,
                    {
                      color: active ? colors.primary : colors.text,
                      fontFamily: active ? "Inter_600SemiBold" : "Inter_400Regular",
                    },
                  ]}
                >
                  {item.label}
                </Text>
                {active && (
                  <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Swipe hint */}
        <View style={styles.hint}>
          <Feather name="chevrons-right" size={13} color={colors.mutedForeground} />
          <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
            Swipe right to open · left to close
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.38)",
  },
  drawer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: DRAWER_WIDTH,
    borderRightWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 24,
  },
  appIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  appName: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  navList: { gap: 4 },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
  },
  navIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  navLabel: { fontSize: 15, flex: 1 },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  hint: {
    position: "absolute",
    bottom: 32,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  hintText: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
