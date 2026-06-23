import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import {
  Alert,
  Animated,
  FlatList,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassView } from "@/components/GlassView";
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
    const contentMatch = node.blocks.some((b) =>
      b.content.toLowerCase().includes(q)
    );

    if (titleMatch || contentMatch) {
      results.push({
        ...node,
        parentPath,
        matchType: titleMatch ? "title" : "content",
      });
    }
    results = results.concat(
      flattenTopics(node.children, query, [...parentPath, node.title])
    );
  }
  return results;
}

export default function TopicsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { topics, addTopic, deleteTopic, toggleTopicComplete, findTopic } =
    useKB();

  const [viewPath, setViewPath] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<TextInput>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  const currentList = useMemo(() => {
    if (viewPath.length === 0) return topics;
    const parentId = viewPath[viewPath.length - 1];
    const parent = findTopic(parentId);
    return parent?.children ?? [];
  }, [topics, viewPath, findTopic]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return flattenTopics(topics, searchQuery);
  }, [topics, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 40],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const handleDrillDown = (id: string) => {
    const topic = findTopic(id);
    if (!topic) return;
    if (topic.children.length > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setViewPath((prev) => [...prev, id]);
    } else {
      router.push(`/view/${id}`);
    }
  };

  const handleTopicPress = (id: string) => {
    router.push(`/view/${id}`);
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setViewPath((prev) => prev.slice(0, -1));
  };

  const handleAdd = () => {
    const parentId =
      viewPath.length > 0 ? viewPath[viewPath.length - 1] : undefined;
    const newId = addTopic(parentId);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => router.push(`/edit/${newId}`), 100);
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete Topic", "This will permanently delete this topic and all its subtopics.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deleteTopic(id);
        },
      },
    ]);
  };

  const handleLongPress = (id: string) => {
    const topic = findTopic(id);
    if (!topic) return;
    Alert.alert(topic.title, undefined, [
      {
        text: topic.completed ? "Mark Incomplete" : "Mark Complete",
        onPress: () => toggleTopicComplete(id),
      },
      { text: "Edit", onPress: () => router.push(`/edit/${id}`) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => handleDelete(id),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const currentParent =
    viewPath.length > 0 ? findTopic(viewPath[viewPath.length - 1]) : null;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const displayList = isSearching ? searchResults : currentList;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Animated blur header border */}
      <Animated.View
        style={[
          styles.headerBorderLine,
          { backgroundColor: colors.border, opacity: headerOpacity },
        ]}
        pointerEvents="none"
      />

      {/* Search bar area */}
      <View
        style={[
          styles.headerArea,
          { paddingTop: topPad + 8 },
        ]}
      >
        {/* Title row */}
        <View style={styles.titleRow}>
          {viewPath.length > 0 && !isSearching ? (
            <TouchableOpacity
              onPress={handleBack}
              style={styles.backBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather name="arrow-left" size={20} color={colors.primary} />
            </TouchableOpacity>
          ) : null}
          <Text style={[styles.bigTitle, { color: colors.text }]} numberOfLines={1}>
            {isSearching
              ? "Search"
              : viewPath.length > 0 && currentParent
              ? currentParent.title
              : "Knowledge Base"}
          </Text>
        </View>

        {/* Search input */}
        <GlassView
          style={styles.searchWrap}
          intensity={60}
          borderRadius={14}
          tint={colors.isDark ? "dark" : "light"}
        >
          <Feather
            name="search"
            size={16}
            color={colors.mutedForeground}
            style={{ marginLeft: 12 }}
          />
          <TextInput
            ref={searchRef}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search topics and content..."
            placeholderTextColor={colors.mutedForeground}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            style={[styles.searchInput, { color: colors.text }]}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearchQuery("");
                Keyboard.dismiss();
              }}
              style={{ paddingRight: 12 }}
            >
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </GlassView>
      </View>

      {/* Topic list */}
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
            <Feather
              name={isSearching ? "search" : "book-open"}
              size={48}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {isSearching ? "No results" : "No topics yet"}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              {isSearching
                ? `Nothing found for "${searchQuery}"`
                : "Tap + to create your first topic"}
            </Text>
          </View>
        }
        renderItem={({ item }: { item: Topic & { parentPath?: string[] } }) => (
          <View>
            {isSearching && item.parentPath && item.parentPath.length > 0 && (
              <Text
                style={[styles.parentPath, { color: colors.mutedForeground }]}
              >
                {item.parentPath.join(" / ")}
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
              onDelete={() => handleDelete(item.id)}
              showChevron
            />
          </View>
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={handleAdd}
        style={[
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: Platform.OS === "web" ? 100 : insets.bottom + 90,
          },
        ]}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={24} color={colors.primaryForeground} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBorderLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    zIndex: 10,
    top: 0,
  },
  headerArea: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 42,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  bigTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    flex: 1,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    paddingVertical: 0,
  },
  empty: {
    paddingTop: 80,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 40,
  },
  parentPath: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: -2,
  },
  fab: {
    position: "absolute",
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
});
