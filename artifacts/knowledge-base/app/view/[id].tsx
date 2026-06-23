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
import { MoveTopicModal } from "@/components/MoveTopicModal";
import { TopicActionSheet } from "@/components/TopicActionSheet";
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
  const { findTopic, deleteTopic, toggleTopicComplete, fontSize } = useKB();

  const topic = findTopic(id ?? "");
  const scrollY = useRef(new Animated.Value(0)).current;

  // Reading timer
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    setElapsed(0);
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => { clearInterval(interval); };
  }, [id]);

  // Modals
  const [showActions, setShowActions] = useState(false);
  const [showMove, setShowMove] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const headerBgOpacity = scrollY.interpolate({ inputRange: [0, 60], outputRange: [0, 1], extrapolate: "clamp" });

  if (!topic) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.notFound}>
          <Feather name="alert-circle" size={48} color={colors.mutedForeground} />
          <Text style={[styles.notFoundText, { color: colors.text }]}>Topic not found</Text>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.primary }]}>
            <Text style={{ color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }}>Go Back</Text>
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
      {/* Action sheet */}
      <TopicActionSheet
        visible={showActions}
        title={topic.title}
        onClose={() => setShowActions(false)}
        actions={[
          {
            icon: topic.completed ? "circle" : "check-circle",
            label: topic.completed ? "Mark Incomplete" : "Mark Complete",
            onPress: () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              toggleTopicComplete(topic.id);
            },
          },
          {
            icon: "edit-2",
            label: "Edit",
            onPress: () => router.push(`/edit/${topic.id}`),
          },
          {
            icon: "corner-right-down",
            label: "Move to…",
            onPress: () => setShowMove(true),
          },
          {
            icon: "trash-2",
            label: "Delete",
            danger: true,
            onPress: () => setShowDeleteConfirm(true),
          },
        ]}
      />

      {/* Move modal */}
      <MoveTopicModal
        visible={showMove}
        topicId={topic.id}
        topicTitle={topic.title}
        onClose={() => setShowMove(false)}
        onMoved={() => router.back()}
      />

      {/* Delete confirm inline */}
      {showDeleteConfirm && (
        <View style={styles.deleteOverlay}>
          <View style={[styles.deleteBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.deleteTitle, { color: colors.text }]}>Delete "{topic.title}"?</Text>
            <Text style={[styles.deleteMsg, { color: colors.mutedForeground }]}>
              This will permanently delete this topic and all its subtopics.
            </Text>
            <View style={styles.deleteButtons}>
              <TouchableOpacity
                style={[styles.deleteBtn, { backgroundColor: colors.secondary }]}
                onPress={() => setShowDeleteConfirm(false)}
              >
                <Text style={[styles.deleteBtnText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteBtn, { backgroundColor: colors.destructive }]}
                onPress={() => {
                  deleteTopic(topic.id);
                  router.back();
                }}
              >
                <Text style={[styles.deleteBtnText, { color: "#fff" }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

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
            style={[StyleSheet.absoluteFill, {
              backgroundColor: colors.surface,
              opacity: headerBgOpacity,
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderBottomColor: colors.border,
            }]}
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

          <Text numberOfLines={1} style={[styles.headerTitle, { color: colors.text, flex: 1 }]}>
            {topic.title}
          </Text>

          <View style={styles.headerActions}>
            {elapsed > 0 && (
              <View style={[styles.timerBadge, { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}20` }]}>
                <Feather name="clock" size={10} color={colors.mutedForeground} />
                <Text style={[styles.timerText, { color: colors.mutedForeground }]}>{formatElapsed(elapsed)}</Text>
              </View>
            )}
            {/* More actions button */}
            <TouchableOpacity
              onPress={() => setShowActions(true)}
              style={styles.iconBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather name="more-horizontal" size={20} color={colors.mutedForeground} />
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
        <View style={{ marginBottom: 24 }}>
          <Text style={[styles.bigTitle, { color: colors.text }]}>{topic.title}</Text>
          {topic.completed && (
            <View style={[styles.completedBadge, { backgroundColor: `${colors.primary}15` }]}>
              <Feather name="check" size={12} color={colors.primary} />
              <Text style={[styles.completedText, { color: colors.primary }]}>Completed</Text>
            </View>
          )}
        </View>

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
    flexDirection: "row", alignItems: "center", gap: 3,
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 10, borderWidth: 1,
  },
  timerText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  editBtn: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  bigTitle: { fontSize: 30, fontFamily: "Inter_700Bold", lineHeight: 36, marginBottom: 8 },
  completedBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 4,
  },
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
  // Delete confirm overlay
  deleteOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    zIndex: 50,
  },
  deleteBox: {
    width: "100%", maxWidth: 360, borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth, padding: 24, gap: 12,
  },
  deleteTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  deleteMsg: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  deleteButtons: { flexDirection: "row", gap: 10, marginTop: 8 },
  deleteBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  deleteBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
