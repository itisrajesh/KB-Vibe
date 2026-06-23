import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { Topic } from "@/context/KnowledgeBaseContext";

const ICON_MAP: Record<string, string> = {
  book: "book-open",
  file: "file-text",
  star: "star",
  zap: "zap",
  heart: "heart",
  home: "home",
  folder: "folder",
  code: "code",
  settings: "settings",
  user: "user",
  globe: "globe",
  music: "music",
  camera: "camera",
  tool: "tool",
  cpu: "cpu",
  database: "database",
  mail: "mail",
  map: "map",
  award: "award",
  activity: "activity",
};

const ICON_COLORS = [
  "#2563EB",
  "#7C3AED",
  "#DB2777",
  "#DC2626",
  "#D97706",
  "#059669",
  "#0891B2",
];

function getIconColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  return ICON_COLORS[Math.abs(hash) % ICON_COLORS.length];
}

interface TopicRowProps {
  topic: Topic;
  onPress: () => void;
  onLongPress?: () => void;
  onDelete?: () => void;
  showChevron?: boolean;
}

export function TopicRow({
  topic,
  onPress,
  onLongPress,
  onDelete,
  showChevron = true,
}: TopicRowProps) {
  const colors = useColors();
  const iconColor = getIconColor(topic.id);
  const iconName = (ICON_MAP[topic.icon] || "file-text") as any;
  const contentPreview = topic.blocks[0]?.content
    .replace(/^#+\s+.+/m, "")
    .replace(/[*_`>#-]/g, "")
    .trim()
    .substring(0, 60);

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 30,
    }).start();
  };

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onLongPress?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onLongPress={handleLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: `${iconColor}18` },
          ]}
        >
          <Feather name={iconName} size={18} color={iconColor} />
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text
              style={[
                styles.title,
                {
                  color: colors.text,
                  textDecorationLine: topic.completed ? "line-through" : "none",
                  opacity: topic.completed ? 0.5 : 1,
                },
              ]}
              numberOfLines={1}
            >
              {topic.title}
            </Text>
            <View style={styles.badges}>
              {topic.completed && (
                <View style={[styles.badge, { backgroundColor: `${colors.primary}20` }]}>
                  <Feather name="check" size={10} color={colors.primary} />
                </View>
              )}
              {topic.children.length > 0 && (
                <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>
                    {topic.children.length}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {contentPreview ? (
            <Text
              style={[styles.preview, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {contentPreview}
            </Text>
          ) : null}
        </View>

        <View style={styles.actions}>
          {onDelete && (
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onDelete();
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={styles.deleteBtn}
            >
              <Feather name="trash-2" size={15} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
          {showChevron && (
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  preview: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  badges: {
    flexDirection: "row",
    gap: 4,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    minWidth: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  deleteBtn: {
    padding: 4,
  },
});
