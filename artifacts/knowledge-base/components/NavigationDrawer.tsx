import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { router, usePathname } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKB } from "@/context/KnowledgeBaseContext";
import { useNav } from "@/context/NavContext";
import { useColors } from "@/hooks/useColors";

const DRAWER_WIDTH = 270;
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
  const { addTopic } = useKB();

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

  const isActive = (route: string) => {
    if (route === "/(tabs)/") return pathname === "/" || pathname === "/index";
    return pathname.includes("settings");
  };

  const handleNewTopic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    closeDrawer();
    const newId = addTopic();
    setTimeout(() => router.push(`/edit/${newId}?new=1`), 120);
  };

  // Always render, use pointerEvents to disable when closed
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={drawerOpen ? "box-none" : "none"}
    >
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
            borderRightColor: colors.border,
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        {/* Glass background */}
        {Platform.OS === "ios" ? (
          <BlurView
            intensity={80}
            tint={colors.isDark ? "dark" : "light"}
            style={[StyleSheet.absoluteFill, styles.drawerBlur]}
          />
        ) : Platform.OS === "web" ? (
          <View
            style={[
              StyleSheet.absoluteFill,
              styles.drawerBlur,
              {
                backgroundColor: colors.isDark
                  ? "rgba(20,20,30,0.72)"
                  : "rgba(255,255,255,0.72)",
              backdropFilter: "blur(28px) saturate(1.8)",
              WebkitBackdropFilter: "blur(28px) saturate(1.8)",
            } as any,
            ]}
          />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFill,
              styles.drawerBlur,
              { backgroundColor: colors.card },
            ]}
          />
        )}

        {/* Content — positioned below safe area */}
        <View
          style={[
            styles.drawerInner,
            {
              paddingTop: Math.max(insets.top, 44) + 12,
              paddingBottom: insets.bottom + 24,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.drawerHeader}>
            <View style={[styles.appIcon, { backgroundColor: `${colors.primary}18` }]}>
              <Feather name="book" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.appName, { color: colors.text }]}>
              Knowledge Base
            </Text>
            <TouchableOpacity
              onPress={closeDrawer}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={[styles.closeBtn, { backgroundColor: colors.secondary }]}
            >
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          {/* New Topic button */}
          <TouchableOpacity
            onPress={handleNewTopic}
            style={[styles.newTopicBtn, { backgroundColor: colors.primary }]}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={16} color={colors.primaryForeground} />
            <Text style={[styles.newTopicLabel, { color: colors.primaryForeground }]}>
              New Topic
            </Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />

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
                    {
                      backgroundColor: active
                        ? `${colors.primary}14`
                        : "transparent",
                    },
                  ]}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.navIcon,
                      {
                        backgroundColor: active
                          ? `${colors.primary}22`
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
                        fontFamily: active
                          ? "Inter_600SemiBold"
                          : "Inter_400Regular",
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                  {active && (
                    <View
                      style={[
                        styles.activeDot,
                        { backgroundColor: colors.primary },
                      ]}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Bottom hint */}
          <View style={styles.hint}>
            <Feather name="chevrons-right" size={13} color={colors.mutedForeground} />
            <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
              Swipe right to open
            </Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.40)",
  },
  drawer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: DRAWER_WIDTH,
    borderRightWidth: StyleSheet.hairlineWidth,
    shadowColor: "#000",
    shadowOffset: { width: 6, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 14,
    overflow: "hidden",
  },
  drawerBlur: {
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  drawerInner: {
    flex: 1,
    paddingHorizontal: 16,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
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
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  newTopicBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  newTopicLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginBottom: 10,
  },
  navList: { gap: 4 },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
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
  hintText: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
