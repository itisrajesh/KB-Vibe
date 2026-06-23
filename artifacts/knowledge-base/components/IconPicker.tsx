import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

const ICONS = [
  "file-text", "book-open", "star", "zap", "heart", "home", "folder",
  "code", "settings", "user", "globe", "music", "camera", "tool",
  "cpu", "database", "mail", "map", "award", "activity", "coffee",
  "feather", "flag", "gift", "layers", "link", "lock", "monitor",
  "package", "phone", "pie-chart", "play", "pocket", "refresh-cw",
  "search", "send", "shield", "shopping-bag", "sun", "target", "truck",
  "umbrella", "wind", "watch", "tv", "thermometer", "tag",
];

interface IconPickerProps {
  visible: boolean;
  current: string;
  onSelect: (icon: string) => void;
  onClose: () => void;
}

export function IconPicker({ visible, current, onSelect, onClose }: IconPickerProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              paddingBottom: insets.bottom + 20,
            },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>Choose Icon</Text>
          <ScrollView contentContainerStyle={styles.grid}>
            {ICONS.map((icon) => (
              <TouchableOpacity
                key={icon}
                onPress={() => {
                  onSelect(icon);
                  onClose();
                }}
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor:
                      current === icon
                        ? `${colors.primary}20`
                        : colors.secondary,
                    borderColor:
                      current === icon ? colors.primary : "transparent",
                  },
                ]}
              >
                <Feather
                  name={icon as any}
                  size={22}
                  color={current === icon ? colors.primary : colors.mutedForeground}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "70%",
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 16,
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  iconBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
});
