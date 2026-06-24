import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlobBackground } from "@/components/BlobBackground";
import { GlassView } from "@/components/GlassView";
import { HamburgerButton } from "@/components/HamburgerButton";
import { MoveTopicModal } from "@/components/MoveTopicModal";
import { TopicActionSheet } from "@/components/TopicActionSheet";
import { TopicRow } from "@/components/TopicRow";
import { useKB, Topic } from "@/context/KnowledgeBaseContext";
import { useColors } from "@/hooks/useColors";

function flattenTopics(
  nodes: Topic[],
  query: string,
  parentPath: string[] = []
): Array<Topic & { parentPath: string[]; matchType: string }> {
  const q = query.toLowerCase();
  let results: Array<Topic & { parentPath: string[]; matchType: string }> = [];
  for (const node of nodes) {
    const titleMatch = node.title.toLowerCase().includes(q);
    const contentMatch = node.blocks.some((b) => b.content.toLowerCase().includes(q));
    if (titleMatch || contentMatch) {
      results.push({ ...node, parentPath, matchType: titleMatch ? "title" : "content" });
    }
    results = results.concat(flattenTopics(node.children, query, [...parentPath, node.title]));
  }
  return results;
}

function ConfirmModal({
  visible, title, message, confirmLabel, danger, onConfirm, onCancel,
}: {
  visible: boolean; title: string; message: string; confirmLabel: string;
  danger?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  const colors = useColors();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.modalBackdrop} onPress={onCancel}>
        <Pressable
          style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[styles.modalTitle, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.modalMessage, { color: colors.mutedForeground }]}>{message}</Text>
          <View style={styles.modalButtons}>
            <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.secondary }]} onPress={onCancel}>
              <Text style={[styles.modalBtnText, { color: colors.text }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: danger ? colors.destructive : colors.primary }]}
              onPress={onConfirm}
            >
              <Text style={[styles.modalBtnText, { color: "#fff" }]}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function TopicsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { topics, addTopic, deleteTopic, toggleTopicComplete, findTopic } = useKB();

  const [viewPath, setViewPath] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<TextInput>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [actionTarget, setActionTarget] = useState<string | null>(null);
  const [moveTarget, setMoveTarget] = useState<string | null>(null);

  const currentList = useMemo(() => {
    if (viewPath.length === 0) return topics;
    const parent = findTopic(viewPath[viewPath.length - 1]);
    return parent?.children ?? [];
  }, [topics, viewPath, findTopic]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return flattenTopics(topics, searchQuery);
  }, [topics, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 40], outputRange: [0, 1], extrapolate: "clamp",
  });

  const handleDrillDown = (id: string) => {
    const topic = findTopic(id);
    if (!topic) return;
    if (topic.children.length > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setViewPath((prev) => [...prev, id]);
    } else {
      router.push(`/view/${id}`);
    }
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setViewPath((prev) => prev.slice(0, -1));
  };

  const handleAdd = () => {
    const parentId = viewPath.length > 0 ? viewPath[viewPath.length - 1] : undefined;
    const newId = addTopic(parentId);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setTimeout(() => router.push(`/edit/${newId}?new=1`), 80);
  };

  const handleDeleteConfirmed = () => {
    if (!deleteTarget) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    deleteTopic(deleteTarget);
    setDeleteTarget(null);
  };

  const handleLongPress = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setActionTarget(id);
  };

  const actionTopic = actionTarget ? findTopic(actionTarget) : null;
  const currentParent = viewPath.length > 0 ? findTopic(viewPath[viewPath.length - 1]) : null;
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const displayList = isSearching ? searchResults : currentList;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Animated blob background */}
      <BlobBackground />

      {/* Modals */}
      <ConfirmModal
        visible={!!deleteTarget}
        title="Delete Topic"
        message="This will permanently delete this topic and all its subtopics."
        confirmLabel="Delete"
        danger
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setDeleteTarget(null)}
      />

      {actionTopic && (
        <TopicActionSheet
          visible={!!actionTarget}
          title={actionTopic.title}
          subtitle={actionTopic.blocks[0]?.content?.slice(0, 60) ?? ""}
          onClose={() => setActionTarget(null)}
          actions={[
            {
              icon: actionTopic.completed ? "circle" : "check-circle",
              label: actionTopic.completed ? "Mark Incomplete" : "Mark Complete",
              onPress: () => toggleTopicComplete(actionTopic.id),
            },
            {
              icon: "edit-2",
              label: "Edit",
              onPress: () => router.push(`/edit/${actionTopic.id}`),
            },
            {
              icon: "corner-right-down",
              label: "Move to…",
              onPress: () => setMoveTarget(actionTopic.id),
            },
            {
              icon: "trash-2",
              label: "Delete",
              danger: true,
              onPress: () => setDeleteTarget(actionTopic.id),
            },
          ]}
        />
      )}

      {moveTarget && (
        <MoveTopicModal
          visible={!!moveTarget}
          topicId={moveTarget}
          topicTitle={findTopic(moveTarget)?.title ?? ""}
          onClose={() => setMoveTarget(null)}
        />
      )}

      {/* Scroll border indicator */}
      <Animated.View
        style={[styles.headerBorderLine, { backgroundColor: colors.border, opacity: headerOpacity }]}
        pointerEvents="none"
      />

      {/* Header */}
      <View style={[styles.headerArea, { paddingTop: topPad + 8 }]}>
        <View style={styles.titleRow}>
          <HamburgerButton />
          {viewPath.length > 0 && !isSearching && (
            <TouchableOpacity
              onPress={handleBack}
              style={styles.backBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather name="arrow-left" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
          <Text style={[styles.bigTitle, { color: colors.text }]} numberOfLines={1}>
            {isSearching
              ? "Search"
              : viewPath.length > 0 && currentParent
              ? currentParent.title
              : "Knowledge Base"}
          </Text>
        </View>

        <GlassView style={styles.searchWrap} intensity={60} borderRadius={14}>
          <Feather name="search" size={16} color={colors.mutedForeground} style={{ marginLeft: 12 }} />
          <TextInput
            ref={searchRef}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search topics and content..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.text }]}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => { setSearchQuery(""); Keyboard.dismiss(); }} style={{ paddingRight: 12 }}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </GlassView>
      </View>

      {/* List */}
      <Animated.FlatList
        data={displayList as any[]}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={{
          paddingTop: 8,
          paddingBottom: Platform.OS === "web" ? 100 : insets.bottom + 100,
        }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name={isSearching ? "search" : "book-open"} size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {isSearching ? "No results" : "No topics yet"}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              {isSearching ? `Nothing found for "${searchQuery}"` : "Tap + to create your first topic"}
            </Text>
          </View>
        }
        renderItem={({ item }: { item: Topic & { parentPath?: string[] } }) => (
          <View>
            {isSearching && item.parentPath && item.parentPath.length > 0 && (
              <Text style={[styles.parentPath, { color: colors.mutedForeground }]}>
                {item.parentPath.join(" › ")}
              </Text>
            )}
            <TopicRow
              topic={item}
              onPress={() => {
                if (isSearching) {
                  setSearchQuery("");
                  Keyboard.dismiss();
                  router.push(`/view/${item.id}`);
                } else {
                  handleDrillDown(item.id);
                }
              }}
              onLongPress={() => handleLongPress(item.id)}
              onDelete={() => setDeleteTarget(item.id)}
              showChevron
            />
          </View>
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={handleAdd}
        style={[styles.fab, { backgroundColor: colors.primary, bottom: Platform.OS === "web" ? 32 : insets.bottom + 24 }]}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={24} color={colors.primaryForeground} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBorderLine: { position: "absolute", left: 0, right: 0, height: StyleSheet.hairlineWidth, zIndex: 10, top: 0 },
  headerArea: { paddingHorizontal: 16, paddingBottom: 10, gap: 10 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 42 },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  bigTitle: { fontSize: 26, fontFamily: "Inter_700Bold", flex: 1 },
  searchWrap: { flexDirection: "row", alignItems: "center", height: 42, gap: 8 },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", paddingVertical: 0 },
  empty: { paddingTop: 80, alignItems: "center", gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  emptySubtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 40 },
  parentPath: { fontSize: 11, fontFamily: "Inter_500Medium", marginHorizontal: 16, marginTop: 8, marginBottom: -2 },
  fab: {
    position: "absolute", right: 20, width: 56, height: 56, borderRadius: 28,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 8,
  },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", alignItems: "center", padding: 24 },
  modalBox: { width: "100%", maxWidth: 360, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 24, gap: 12 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalMessage: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  modalButtons: { flexDirection: "row", gap: 10, marginTop: 8 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  modalBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
