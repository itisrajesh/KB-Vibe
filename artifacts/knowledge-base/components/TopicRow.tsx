import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { Topic } from "@/context/KnowledgeBaseContext";

/**
 * Maps short legacy icon names → valid Feather icon names.
 * If the stored icon name is already a valid Feather name (e.g. "book-open"),
 * it passes through directly — this handles the expanded IconPicker icons.
 */
const ICON_MAP: Record<string, string> = {
  book: "book-open",
  file: "file-text",
};

/** Curated list of known valid Feather icon names for validation */
const VALID_FEATHER: Set<string> = new Set([
  "activity","airplay","alert-circle","alert-octagon","alert-triangle","align-center","align-justify","align-left","align-right",
  "anchor","aperture","archive","arrow-down","arrow-down-circle","arrow-down-left","arrow-down-right","arrow-left","arrow-left-circle",
  "arrow-right","arrow-right-circle","arrow-up","arrow-up-circle","arrow-up-left","arrow-up-right","at-sign","award",
  "bar-chart","bar-chart-2","battery","battery-charging","bell","bell-off","bluetooth","bold","book","book-open","bookmark",
  "box","briefcase","calendar","camera","camera-off","cast","check","check-circle","check-square","chevron-down","chevron-left",
  "chevron-right","chevron-up","chevrons-down","chevrons-left","chevrons-right","chevrons-up","chrome","circle","clipboard",
  "clock","cloud","cloud-drizzle","cloud-lightning","cloud-off","cloud-rain","cloud-snow","code","codepen","codesandbox",
  "coffee","columns","command","compass","copy","corner-down-left","corner-down-right","corner-left-down","corner-left-up",
  "corner-right-down","corner-right-up","corner-up-left","corner-up-right","cpu","credit-card","crop","crosshair",
  "database","delete","disc","divide","divide-circle","divide-square","dollar-sign","download","download-cloud","dribbble",
  "droplet","edit","edit-2","edit-3","external-link","eye","eye-off","facebook","fast-forward","feather","figma",
  "file","file-minus","file-plus","file-text","film","filter","flag","folder","folder-minus","folder-plus",
  "framer","frown","gift","git-branch","git-commit","git-merge","git-pull-request","github","gitlab","globe",
  "grid","hard-drive","hash","headphones","heart","help-circle","hexagon","home","image","inbox","info",
  "instagram","italic","key","layers","layout","life-buoy","link","link-2","linkedin","list","loader","lock",
  "log-in","log-out","mail","map","map-pin","maximize","maximize-2","meh","menu","message-circle","message-square",
  "mic","mic-off","minimize","minimize-2","minus","minus-circle","minus-square","monitor","moon","more-horizontal",
  "more-vertical","mouse-pointer","move","music","navigation","navigation-2","octagon","package","paperclip",
  "pause","pause-circle","pen-tool","percent","phone","phone-call","phone-forwarded","phone-incoming","phone-missed",
  "phone-off","phone-outgoing","pie-chart","play","play-circle","plus","plus-circle","plus-square","pocket","power",
  "printer","radio","refresh-ccw","refresh-cw","repeat","rewind","rotate-ccw","rotate-cw","rss","save",
  "scissors","search","send","server","settings","share","share-2","shield","shield-off","shopping-bag",
  "shopping-cart","sidebar","skip-back","skip-forward","slack","slash","sliders","smartphone","smile","speaker",
  "square","star","stop-circle","sun","sunrise","sunset","table","tablet","tag","target","terminal","thermometer",
  "thumbs-down","thumbs-up","toggle-left","toggle-right","tool","trash","trash-2","trello","trending-down",
  "trending-up","triangle","truck","tv","twitch","twitter","type","umbrella","underline","unlock","upload",
  "upload-cloud","user","user-check","user-minus","user-plus","user-x","users","video","video-off","voicemail",
  "volume","volume-1","volume-2","volume-x","watch","wifi","wifi-off","wind","x","x-circle","x-octagon",
  "x-square","youtube","zap","zap-off","zoom-in","zoom-out",
]);

function resolveIcon(name: string): string {
  // 1. Try legacy short-name map first
  if (ICON_MAP[name]) return ICON_MAP[name];
  // 2. If already a valid Feather name, use directly (covers all IconPicker names)
  if (VALID_FEATHER.has(name)) return name;
  // 3. Fallback
  return "file-text";
}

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
  const iconName = resolveIcon(topic.icon) as any;

  const contentPreview = topic.blocks[0]?.content
    .replace(/^#+\s+.+/m, "")
    .replace(/[*_`>#-]/g, "")
    .trim()
    .substring(0, 60);

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 30 }).start();
  };
  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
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
        <View style={[styles.iconWrap, { backgroundColor: `${iconColor}18` }]}>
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
            <Text style={[styles.preview, { color: colors.mutedForeground }]} numberOfLines={1}>
              {contentPreview}
            </Text>
          ) : null}
        </View>

        <View style={styles.actions}>
          {onDelete && (
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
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
  iconWrap: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  content: { flex: 1, gap: 3 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  title: { fontSize: 15, fontFamily: "Inter_600SemiBold", flex: 1 },
  preview: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
  badges: { flexDirection: "row", gap: 4 },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, minWidth: 20, alignItems: "center", justifyContent: "center" },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  actions: { flexDirection: "row", alignItems: "center", gap: 8 },
  deleteBtn: { padding: 4 },
});
