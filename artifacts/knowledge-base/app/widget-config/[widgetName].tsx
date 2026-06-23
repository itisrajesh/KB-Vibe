/**
 * Widget Configuration Screen
 *
 * Android launches this screen when the user places the widget on their home screen.
 * The user picks which topic to display, then the widget is rendered.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { requestWidgetUpdate } from "react-native-android-widget";
import React, { useMemo, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KnowledgeBaseWidget } from "@/widgets/KnowledgeBaseWidget";
import { useKB } from "@/context/KnowledgeBaseContext";
import { useColors } from "@/hooks/useColors";

const WIDGET_STORAGE_KEY = "@widget_topic_id";

export default function WidgetConfigScreen() {
  const { widgetName } = useLocalSearchParams<{ widgetName: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { findTopic, getMoveDestinations } = useKB();
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const allDestinations = useMemo(() => getMoveDestinations("__none__"), [getMoveDestinations]);

  const handleConfirm = async () => {
    if (!selected || !widgetName) return;
    setSaving(true);
    try {
      await AsyncStorage.setItem(`${WIDGET_STORAGE_KEY}_${widgetName}`, selected);

      const topic = findTopic(selected);
      const content = topic?.blocks?.map((b) => b.content).join("\n\n") ?? "";

      await requestWidgetUpdate({
        widgetName: widgetName as string,
        renderWidget: () =>
          // @ts-ignore — createElement used here so the widget file doesn't run at module load on web
          require("react").default.createElement(KnowledgeBaseWidget, {
            data: {
              topicTitle: topic?.title ?? "Untitled",
              topicContent: content,
              topicIcon: topic?.icon ?? "file",
              topicId: selected,
              isDark: false,
            },
          }),
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.back();
    } catch (e) {
      console.warn("Widget config error:", e);
    } finally {
      setSaving(false);
    }
  };

  const topPad = Platform.OS === "web" ? 20 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="x" size={22} color={colors.mutedForeground} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Widget Setup</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            Choose which topic to show on your home screen
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleConfirm}
          disabled={!selected || saving}
          style={[styles.addBtn, { backgroundColor: colors.primary, opacity: !selected || saving ? 0.4 : 1 }]}
        >
          <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>
            {saving ? "Saving…" : "Add Widget"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Topic list */}
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SELECT A TOPIC</Text>

        {allDestinations.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="book-open" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No topics yet. Create some in the app first.
            </Text>
          </View>
        ) : (
          allDestinations.map(({ topic, depth }) => (
            <TouchableOpacity
              key={topic.id}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelected(topic.id);
              }}
              style={[
                styles.topicRow,
                {
                  paddingLeft: 12 + depth * 18,
                  backgroundColor: selected === topic.id ? `${colors.primary}12` : colors.card,
                  borderColor: selected === topic.id ? colors.primary : colors.border,
                  borderLeftWidth: selected === topic.id ? 3 : StyleSheet.hairlineWidth,
                },
              ]}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBadge, { backgroundColor: `${colors.primary}15` }]}>
                <Feather
                  name={(topic.icon ?? "file") as any}
                  size={14}
                  color={selected === topic.id ? colors.primary : colors.mutedForeground}
                />
              </View>
              <Text
                style={[
                  styles.topicTitle,
                  {
                    color: selected === topic.id ? colors.primary : colors.text,
                    fontFamily: selected === topic.id ? "Inter_600SemiBold" : "Inter_400Regular",
                  },
                ]}
                numberOfLines={1}
              >
                {topic.title}
              </Text>
              {topic.children.length > 0 && (
                <Text style={[styles.badge, { color: colors.mutedForeground }]}>
                  {topic.children.length}
                </Text>
              )}
              {selected === topic.id && <Feather name="check-circle" size={16} color={colors.primary} />}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "flex-start",
    paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth, gap: 12,
  },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, alignSelf: "flex-start" },
  addBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, marginBottom: 10, marginLeft: 4 },
  topicRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    padding: 12, borderRadius: 12, marginBottom: 6,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconBadge: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  topicTitle: { flex: 1, fontSize: 14 },
  badge: { fontSize: 12, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", paddingVertical: 48, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32 },
});
