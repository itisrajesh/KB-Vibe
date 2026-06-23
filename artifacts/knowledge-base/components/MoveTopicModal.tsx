import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKB } from "@/context/KnowledgeBaseContext";
import { useColors } from "@/hooks/useColors";

interface MoveTopicModalProps {
  visible: boolean;
  topicId: string;
  topicTitle: string;
  onClose: () => void;
  onMoved?: () => void;
}

export function MoveTopicModal({
  visible,
  topicId,
  topicTitle,
  onClose,
  onMoved,
}: MoveTopicModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { moveTopic, getMoveDestinations } = useKB();
  const [selected, setSelected] = useState<string | null | "ROOT">("ROOT");

  const destinations = getMoveDestinations(topicId);

  const handleMove = () => {
    if (selected === undefined) return;
    const newParentId = selected === "ROOT" ? null : (selected as string | null);
    moveTopic(topicId, newParentId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onMoved?.();
    onClose();
  };

  const isRoot = selected === "ROOT";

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
              backgroundColor: colors.card,
              paddingBottom: Platform.OS === "web" ? 24 : insets.bottom + 16,
              borderColor: colors.border,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Handle */}
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>Move Topic</Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]} numberOfLines={1}>
                "{topicTitle}"
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            SELECT DESTINATION
          </Text>

          {/* Destination list */}
          <ScrollView
            style={styles.list}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Root option */}
            <DestRow
              label="Top Level (no parent)"
              depth={0}
              icon="home"
              selected={isRoot}
              onPress={() => setSelected("ROOT")}
              colors={colors}
              isRoot
            />

            {/* All other topics */}
            {destinations.map(({ topic, depth }) => (
              <DestRow
                key={topic.id}
                label={topic.title}
                depth={depth}
                icon={topic.icon}
                selected={selected === topic.id}
                onPress={() => setSelected(topic.id)}
                colors={colors}
              />
            ))}

            {destinations.length === 0 && (
              <View style={styles.empty}>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No other topics to move into.
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Move button */}
          <TouchableOpacity
            onPress={handleMove}
            disabled={selected === undefined}
            style={[
              styles.moveBtn,
              { backgroundColor: colors.primary, opacity: selected === undefined ? 0.4 : 1 },
            ]}
          >
            <Feather name="corner-right-down" size={16} color={colors.primaryForeground} />
            <Text style={[styles.moveBtnLabel, { color: colors.primaryForeground }]}>
              Move here
            </Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function DestRow({
  label,
  depth,
  icon,
  selected,
  onPress,
  colors,
  isRoot,
}: {
  label: string;
  depth: number;
  icon: string;
  selected: boolean;
  onPress: () => void;
  colors: any;
  isRoot?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.destRow,
        {
          paddingLeft: 12 + depth * 20,
          backgroundColor: selected ? `${colors.primary}12` : "transparent",
          borderLeftWidth: selected ? 2.5 : 0,
          borderLeftColor: colors.primary,
        },
      ]}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.destIcon,
          {
            backgroundColor: selected
              ? `${colors.primary}20`
              : `${colors.primary}10`,
          },
        ]}
      >
        <Feather
          name={(icon ?? "file") as any}
          size={14}
          color={selected ? colors.primary : colors.mutedForeground}
        />
      </View>
      <Text
        style={[
          styles.destLabel,
          {
            color: selected ? colors.primary : colors.text,
            fontFamily: selected ? "Inter_600SemiBold" : "Inter_400Regular",
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {selected && (
        <Feather name="check" size={15} color={colors.primary} />
      )}
      {!isRoot && depth > 0 && (
        <Text style={[styles.depthHint, { color: colors.mutedForeground }]}>
          {"  ".repeat(depth)}
        </Text>
      )}
    </TouchableOpacity>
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
    borderWidth: StyleSheet.hairlineWidth,
    maxHeight: "80%",
    paddingHorizontal: 16,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  title: { fontSize: 17, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginTop: 14,
    marginBottom: 6,
    marginLeft: 4,
  },
  list: { flex: 1, marginBottom: 12 },
  destRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    paddingRight: 12,
    gap: 10,
    borderRadius: 10,
    marginBottom: 2,
  },
  destIcon: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  destLabel: { flex: 1, fontSize: 14 },
  depthHint: { fontSize: 10 },
  empty: { paddingVertical: 24, alignItems: "center" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  moveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 4,
  },
  moveBtnLabel: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
