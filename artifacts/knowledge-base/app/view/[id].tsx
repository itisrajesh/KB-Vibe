import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { TopicRow } from "@/components/TopicRow";
import { useKB } from "@/context/KnowledgeBaseContext";
import { useColors } from "@/hooks/useColors";

function formatElapsed(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function ViewTopicScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { findTopic, toggleTopicComplete, fontSize } = useKB();

  const topic = findTopic(id ?? "");
  const scrollY = useRef(new Animated.Value(0)).current;

  // Reading timer
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    setElapsed(0);
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => {
      clearInterval(interval);
      setElapsed(0);
    };
  }, [id]);

  const headerBgOpacity = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const titleScale = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [1, 0.88],
    extrapolate: "clamp",
  });

  const titleTranslateY = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [0, -4],
    extrapolate: "clamp",
  });

  if (!topic) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.notFound}>
          <Feather name="alert-circle" size={48} color={colors.mutedForeground} />
          <Text style={[styles.notFoundText, { color: colors.text }]}>Topic not found</Text>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backButton, { backgroundColor: colors.primary }]}
          >
            <Text style={{ color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const allContent = topic.blocks.map((b) => b.content).join("\n\n");
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const isIOS = Platform.OS === "ios";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Floating header */}
      <View style={[styles.header, { paddingTop: topPad, zIndex: 20 }]}>
        {isIOS ? (
          <BlurView
            intensity={80}
            tint={colors.isDark ? "dark" : "light"}
            style={[StyleSheet.absoluteFill, { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}
          />
        ) : Platform.OS === "web" ? (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: colors.isDark ? "rgba(20,20,30,0.55)" : "rgba(255,255,255,0.55)",
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: colors.border,
                // @ts-ignore
                backdropFilter: "blur(24px) saturate(1.6)",
                WebkitBackdropFilter: "blur(24px) saturate(1.6)",
              },
            ]}
          />
        ) : (
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: colors.surface,
                opacity: headerBgOpacity,
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: colors.border,
              },
            ]}
          />
        )}

        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.iconBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather name="arrow-left" size={20} color={colors.primary} />
          </TouchableOpacity>

          <Animated.Text
            numberOfLines={1}
            style={[
              styles.headerTitle,
              { color: colors.text, transform: [{ scale: titleScale }, { translateY: titleTranslateY }], flex: 1 },
            ]}
          >
            {topic.title}
          </Animated.Text>

          <View style={styles.headerActions}>
            {/* Reading timer badge */}
            {elapsed > 0 && (
              <View style={[styles.timerBadge, { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}20` }]}>
                <Feather name="clock" size={10} color={colors.mutedForeground} />
                <Text style={[styles.timerText, { color: colors.mutedForeground }]}>
                  {formatElapsed(elapsed)}
                </Text>
              </View>
            )}
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                toggleTopicComplete(topic.id);
              }}
              style={styles.iconBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather
                name={topic.completed ? "check-circle" : "circle"}
                size={20}
                color={topic.completed ? colors.primary : colors.mutedForeground}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push(`/edit/${topic.id}`)}
              style={[styles.editBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="edit-2" size={15} color={colors.primaryForeground} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Scrollable content */}
      <Animated.ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: topPad + 60,
          paddingBottom: Platform.OS === "web" ? 60 : insets.bottom + 80,
          paddingHorizontal: 20,
        }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Large title at top */}
        <View style={{ marginBottom: 24 }}>
          <Text style={[styles.bigTitle, { color: colors.text }]}>{topic.title}</Text>
          {topic.completed && (
            <View style={[styles.completedBadge, { backgroundColor: `${colors.primary}15` }]}>
              <Feather name="check" size={12} color={colors.primary} />
              <Text style={[styles.completedText, { color: colors.primary }]}>Completed</Text>
            </View>
          )}
        </View>

        {/* Markdown content */}
        {allContent.trim() ? (
          <MarkdownRenderer content={allContent} fontSize={fontSize} />
        ) : (
          <View style={styles.emptyContent}>
            <Feather name="file-text" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyContentText, { color: colors.mutedForeground }]}>
              No content yet. Tap the edit button to start writing.
            </Text>
            <TouchableOpacity
              onPress={() => router.push(`/edit/${topic.id}`)}
              style={[styles.editEmptyBtn, { borderColor: colors.primary }]}
            >
              <Feather name="edit-2" size={14} color={colors.primary} />
              <Text style={[styles.editEmptyLabel, { color: colors.primary }]}>Start writing</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Children section */}
        {topic.children.length > 0 && (
          <View style={styles.childrenSection}>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.childrenHeader, { color: colors.mutedForeground }]}>SUBTOPICS</Text>
            {topic.children.map((child) => (
              <TopicRow
                key={child.id}
                topic={child}
                onPress={() => router.push(`/view/${child.id}`)}
                onLongPress={() => {}}
                onDelete={undefined}
                showChevron
              />
            ))}
          </View>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { position: "absolute", top: 0, left: 0, right: 0, overflow: "hidden" },
  headerContent: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, height: 52, gap: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  timerText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  editBtn: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  bigTitle: { fontSize: 30, fontFamily: "Inter_700Bold", lineHeight: 36, marginBottom: 8 },
  completedBadge: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 4 },
  completedText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  emptyContent: { alignItems: "center", paddingVertical: 40, gap: 12 },
  emptyContentText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 30 },
  editEmptyBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, marginTop: 8 },
  editEmptyLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  childrenSection: { marginTop: 20, gap: 4, marginHorizontal: -20 },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 20, marginBottom: 12 },
  childrenHeader: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1, paddingHorizontal: 20, marginBottom: 4 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  notFoundText: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  backButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
});
