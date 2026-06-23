import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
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
import { IconPicker } from "@/components/IconPicker";
import { useKB } from "@/context/KnowledgeBaseContext";
import { useColors } from "@/hooks/useColors";

const ICONS_MAP: Record<string, string> = {
  "file-text": "file",
  "book-open": "book",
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

function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  danger,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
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
              <Text style={[styles.modalBtnText, { color: colors.text }]}>Keep editing</Text>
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

export default function EditTopicScreen() {
  const { id, new: isNewParam } = useLocalSearchParams<{ id: string; new?: string }>();
  const isNewTopic = isNewParam === "1";
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { findTopic, updateTopicTitle, updateTopicIcon, updateBlocks, deleteTopic } = useKB();

  const topic = findTopic(id ?? "");

  const [title, setTitle] = useState(topic?.title ?? "");
  const [content, setContent] = useState(topic?.blocks[0]?.content ?? "");
  const [iconPickerVisible, setIconPickerVisible] = useState(false);
  const [currentIcon, setCurrentIcon] = useState(topic?.icon ?? "file");
  const [hasChanges, setHasChanges] = useState(false);
  const [showDiscardModal, setShowDiscardModal] = useState(false);
  const [titleError, setTitleError] = useState(false);

  const contentRef = useRef<TextInput>(null);

  useEffect(() => {
    if (topic) {
      setTitle(topic.title);
      setContent(topic.blocks[0]?.content ?? "");
      setCurrentIcon(topic.icon);
    }
  }, [id]);

  const handleTitleChange = (t: string) => {
    setTitle(t);
    setHasChanges(true);
    if (titleError && t.trim()) setTitleError(false);
  };

  const handleContentChange = (c: string) => {
    setContent(c);
    setHasChanges(true);
  };

  const handleSave = () => {
    if (!topic) return;
    if (!title.trim()) {
      setTitleError(true);
      return;
    }
    updateTopicTitle(topic.id, title.trim());
    updateTopicIcon(topic.id, currentIcon);
    updateBlocks(topic.id, [
      { id: topic.blocks[0]?.id ?? Date.now().toString(), content },
    ]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.back();
  };

  const handleDiscard = () => {
    if (isNewTopic) {
      // Topic was just created — delete it since user cancelled
      if (topic) deleteTopic(topic.id);
      router.back();
      return;
    }
    if (hasChanges) {
      setShowDiscardModal(true);
    } else {
      router.back();
    }
  };

  const handleDiscardConfirmed = () => {
    setShowDiscardModal(false);
    router.back();
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = content.length;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!topic) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text, padding: 20 }}>Topic not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <ConfirmModal
        visible={showDiscardModal}
        title="Discard changes?"
        message="Your unsaved changes will be lost."
        confirmLabel="Discard"
        danger
        onConfirm={handleDiscardConfirmed}
        onCancel={() => setShowDiscardModal(false)}
      />

      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topPad, backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={handleDiscard}
            style={styles.headerBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather name="x" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>

          <Text style={[styles.headerTitle, { color: colors.mutedForeground }]}>
            {isNewTopic ? "New Topic" : "Edit Topic"}
          </Text>

          <TouchableOpacity
            onPress={handleSave}
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="check" size={16} color={colors.primaryForeground} />
            <Text style={[styles.saveBtnLabel, { color: colors.primaryForeground }]}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 80 : insets.bottom + 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Title + icon row */}
        <View style={styles.titleSection}>
          <TouchableOpacity
            onPress={() => setIconPickerVisible(true)}
            style={[styles.iconBtn, { backgroundColor: `${colors.primary}15` }]}
          >
            <Feather name={(ICONS_MAP[currentIcon] ?? currentIcon) as any} size={22} color={colors.primary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <TextInput
              value={title}
              onChangeText={handleTitleChange}
              placeholder="Topic title..."
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.titleInput,
                { color: colors.text, borderColor: titleError ? colors.destructive : "transparent", borderWidth: 1, borderRadius: 8, paddingHorizontal: 4 },
              ]}
              returnKeyType="next"
              onSubmitEditing={() => contentRef.current?.focus()}
              selectTextOnFocus
              autoFocus={isNewTopic}
            />
            {titleError && (
              <Text style={[styles.errorText, { color: colors.destructive }]}>Title is required</Text>
            )}
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Content editor */}
        <TextInput
          ref={contentRef}
          value={content}
          onChangeText={handleContentChange}
          placeholder={`Write in Markdown...\n\n# Heading\n**bold** *italic* \`code\`\n\n- List item\n\n> Blockquote`}
          placeholderTextColor={colors.mutedForeground}
          style={[styles.contentInput, { color: colors.text }]}
          multiline
          textAlignVertical="top"
          autoCapitalize="sentences"
          scrollEnabled={false}
        />
      </ScrollView>

      {/* Footer stats */}
      <View
        style={[
          styles.footer,
          { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom },
        ]}
      >
        <Text style={[styles.stats, { color: colors.mutedForeground }]}>
          {wordCount} words · {charCount} chars
        </Text>
        <TouchableOpacity
          onPress={() => setIconPickerVisible(true)}
          style={[styles.changeIconBtn, { borderColor: colors.border }]}
        >
          <Feather name="grid" size={13} color={colors.mutedForeground} />
          <Text style={[styles.changeIconLabel, { color: colors.mutedForeground }]}>Icon</Text>
        </TouchableOpacity>
      </View>

      <IconPicker
        visible={iconPickerVisible}
        current={currentIcon}
        onSelect={(icon) => { setCurrentIcon(icon); setHasChanges(true); }}
        onClose={() => setIconPickerVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { borderBottomWidth: StyleSheet.hairlineWidth },
  headerRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, height: 52, gap: 12 },
  headerBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium", textAlign: "center" },
  saveBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  saveBtnLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  titleSection: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: 16, paddingTop: 20, paddingBottom: 14, gap: 12 },
  iconBtn: { width: 46, height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center", marginTop: 2 },
  titleInput: { fontSize: 22, fontFamily: "Inter_700Bold", lineHeight: 30, padding: 0 },
  errorText: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 16 },
  contentInput: {
    flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 24,
    paddingHorizontal: 20, paddingTop: 16, minHeight: 400, padding: 0,
  },
  footer: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth },
  stats: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular" },
  changeIconBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  changeIconLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  // Modal
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", alignItems: "center", padding: 24 },
  modalBox: { width: "100%", maxWidth: 360, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 24, gap: 12 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalMessage: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  modalButtons: { flexDirection: "row", gap: 10, marginTop: 8 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  modalBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
