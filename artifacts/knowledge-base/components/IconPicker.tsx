import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

// Full curated Feather icon set, grouped by category
const ICON_GROUPS: { label: string; icons: string[] }[] = [
  {
    label: "Files & Docs",
    icons: [
      "file", "file-text", "file-plus", "file-minus",
      "folder", "folder-plus", "folder-minus",
      "book", "book-open", "bookmark", "clipboard",
      "archive", "inbox", "paperclip", "edit", "edit-2", "edit-3",
    ],
  },
  {
    label: "UI & Actions",
    icons: [
      "star", "heart", "flag", "tag", "award", "gift",
      "check", "check-circle", "check-square",
      "plus", "plus-circle", "minus", "x", "x-circle",
      "search", "filter", "list", "grid", "layers",
      "copy", "save", "share", "share-2", "send", "download", "upload",
      "trash", "trash-2", "delete", "lock", "unlock",
    ],
  },
  {
    label: "People & Comm",
    icons: [
      "user", "user-check", "user-plus", "user-minus", "users",
      "mail", "message-circle", "message-square",
      "phone", "phone-call", "voicemail",
      "bell", "bell-off", "at-sign", "hash",
    ],
  },
  {
    label: "Tech & Dev",
    icons: [
      "code", "terminal", "cpu", "database", "server", "hard-drive",
      "monitor", "smartphone", "tablet", "tv", "watch",
      "wifi", "bluetooth", "radio", "cast",
      "github", "gitlab", "git-branch", "git-commit", "git-merge",
      "command", "package", "box", "layers",
    ],
  },
  {
    label: "Media",
    icons: [
      "camera", "image", "film", "video", "video-off",
      "music", "headphones", "speaker", "volume", "volume-2", "volume-x",
      "play", "play-circle", "pause", "pause-circle", "stop-circle",
      "skip-back", "skip-forward", "rewind", "fast-forward",
      "mic", "mic-off", "disc",
    ],
  },
  {
    label: "Charts & Data",
    icons: [
      "activity", "bar-chart", "bar-chart-2", "pie-chart",
      "trending-up", "trending-down",
      "percent", "dollar-sign", "credit-card",
      "sliders", "toggle-left", "toggle-right",
    ],
  },
  {
    label: "Navigation",
    icons: [
      "home", "map", "map-pin", "navigation", "navigation-2",
      "compass", "globe", "link", "link-2", "external-link",
      "arrow-up", "arrow-down", "arrow-left", "arrow-right",
      "chevron-up", "chevron-down", "chevron-left", "chevron-right",
    ],
  },
  {
    label: "Nature & Life",
    icons: [
      "sun", "moon", "cloud", "cloud-rain", "cloud-snow", "cloud-lightning",
      "wind", "umbrella", "thermometer", "droplet",
      "zap", "zap-off", "feather", "eye", "eye-off",
    ],
  },
  {
    label: "Work & Tools",
    icons: [
      "briefcase", "tool", "settings", "sliders",
      "truck", "shopping-bag", "shopping-cart",
      "calendar", "clock", "timer", "watch",
      "coffee", "anchor", "target", "crosshair",
      "scissors", "crop", "printer", "layout", "sidebar",
    ],
  },
  {
    label: "Shapes & Misc",
    icons: [
      "circle", "square", "triangle", "octagon", "hexagon",
      "loader", "refresh-cw", "refresh-ccw", "rotate-cw", "rotate-ccw",
      "maximize", "minimize", "maximize-2", "minimize-2",
      "move", "shuffle", "repeat",
      "info", "help-circle", "alert-circle", "alert-triangle",
      "smile", "meh", "frown", "pocket", "power",
    ],
  },
];

const ALL_ICONS = ICON_GROUPS.flatMap((g) => g.icons);

interface IconPickerProps {
  visible: boolean;
  current: string;
  onSelect: (icon: string) => void;
  onClose: () => void;
}

export function IconPicker({ visible, current, onSelect, onClose }: IconPickerProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  const q = query.trim().toLowerCase();

  const displayedGroups = q
    ? [{ label: "Results", icons: ALL_ICONS.filter((ic) => ic.includes(q)) }]
    : activeGroup
    ? ICON_GROUPS.filter((g) => g.label === activeGroup)
    : ICON_GROUPS;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              paddingBottom: Platform.OS === "web" ? 20 : insets.bottom + 16,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Handle */}
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Choose Icon</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View style={[styles.searchWrap, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Feather name="search" size={15} color={colors.mutedForeground} />
            <TextInput
              value={query}
              onChangeText={(t) => { setQuery(t); setActiveGroup(null); }}
              placeholder="Search icons…"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.searchInput, { color: colors.text }]}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery("")}>
                <Feather name="x-circle" size={15} color={colors.mutedForeground} />
              </TouchableOpacity>
            )}
          </View>

          {/* Category pills */}
          {!q && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.pillRow}
              contentContainerStyle={{ gap: 6, paddingHorizontal: 16, paddingVertical: 4 }}
            >
              <TouchableOpacity
                onPress={() => setActiveGroup(null)}
                style={[
                  styles.pill,
                  {
                    backgroundColor: !activeGroup ? colors.primary : colors.secondary,
                    borderColor: !activeGroup ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={[styles.pillText, { color: !activeGroup ? colors.primaryForeground : colors.mutedForeground }]}>
                  All
                </Text>
              </TouchableOpacity>
              {ICON_GROUPS.map((g) => (
                <TouchableOpacity
                  key={g.label}
                  onPress={() => setActiveGroup(activeGroup === g.label ? null : g.label)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: activeGroup === g.label ? colors.primary : colors.secondary,
                      borderColor: activeGroup === g.label ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: activeGroup === g.label ? colors.primaryForeground : colors.mutedForeground }]}>
                    {g.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {/* Icon grid */}
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {displayedGroups.map((group) => (
              <View key={group.label} style={styles.group}>
                {!q && !activeGroup && (
                  <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>
                    {group.label}
                  </Text>
                )}
                <View style={styles.grid}>
                  {group.icons.map((icon) => {
                    const active = current === icon;
                    return (
                      <TouchableOpacity
                        key={icon}
                        onPress={() => { onSelect(icon); onClose(); }}
                        style={[
                          styles.iconBtn,
                          {
                            backgroundColor: active ? `${colors.primary}20` : colors.secondary,
                            borderColor: active ? colors.primary : "transparent",
                          },
                        ]}
                      >
                        <Feather
                          name={icon as any}
                          size={22}
                          color={active ? colors.primary : colors.mutedForeground}
                        />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}
            {displayedGroups.every((g) => g.icons.length === 0) && (
              <View style={styles.noResults}>
                <Feather name="search" size={32} color={colors.mutedForeground} />
                <Text style={[styles.noResultsText, { color: colors.mutedForeground }]}>
                  No icons found for "{query}"
                </Text>
              </View>
            )}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "82%",
    minHeight: 400,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 4,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  title: { flex: 1, fontSize: 17, fontFamily: "Inter_700Bold" },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    paddingVertical: 0,
  },
  pillRow: { flexGrow: 0, marginBottom: 8 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 20, gap: 16 },
  group: { gap: 8 },
  groupLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    paddingLeft: 2,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  iconBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  noResults: { alignItems: "center", paddingTop: 40, gap: 12 },
  noResultsText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
