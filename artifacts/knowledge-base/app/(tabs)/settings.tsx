import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKB } from "@/context/KnowledgeBaseContext";
import { useColors } from "@/hooks/useColors";
import { THEME_KEYS, ThemeKey } from "@/constants/colors";
import colorsConfig from "@/constants/colors";

function SectionLabel({ label }: { label: string }) {
  const colors = useColors();
  return (
    <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
      {label}
    </Text>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {children}
    </View>
  );
}

function Row({
  icon,
  label,
  right,
  onPress,
  danger,
  last,
}: {
  icon: string;
  label: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  last?: boolean;
}) {
  const colors = useColors();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.row,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
      ]}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.rowIcon,
          { backgroundColor: danger ? `${colors.destructive}15` : `${colors.primary}15` },
        ]}
      >
        <Feather
          name={icon as any}
          size={16}
          color={danger ? colors.destructive : colors.primary}
        />
      </View>
      <Text
        style={[
          styles.rowLabel,
          { color: danger ? colors.destructive : colors.text },
        ]}
      >
        {label}
      </Text>
      {right ?? (
        onPress ? <Feather name="chevron-right" size={16} color={colors.mutedForeground} /> : null
      )}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { themeKey, setThemeKey, fontSize, setFontSize, exportTopics, importTopics, topics } = useKB();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleExport = async () => {
    try {
      const data = exportTopics();
      await Share.share({
        message: data,
        title: "Knowledge Base Export",
      });
    } catch (e) {
      Alert.alert("Export failed", "Could not export data.");
    }
  };

  const handleClearAll = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all topics. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            importTopics([]);
          },
        },
      ]
    );
  };

  const FONT_SIZES: Array<{ key: "xs" | "sm" | "base" | "lg" | "xl"; label: string }> = [
    { key: "xs", label: "XS" },
    { key: "sm", label: "S" },
    { key: "base", label: "M" },
    { key: "lg", label: "L" },
    { key: "xl", label: "XL" },
  ];

  const totalTopics = topics.length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 8,
          paddingBottom: Platform.OS === "web" ? 100 : insets.bottom + 100,
          gap: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.bigTitle, { color: colors.text }]}>Settings</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {totalTopics} topic{totalTopics !== 1 ? "s" : ""} in your knowledge base
          </Text>
        </View>

        {/* Appearance */}
        <View style={styles.section}>
          <SectionLabel label="APPEARANCE" />
          <Card>
            <View style={styles.themeGrid}>
              {THEME_KEYS.map((key) => {
                const theme = colorsConfig.themes[key];
                const isActive = themeKey === key;
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setThemeKey(key as ThemeKey);
                    }}
                    style={[
                      styles.themeChip,
                      {
                        backgroundColor: isActive
                          ? `${theme.swatch}20`
                          : colors.secondary,
                        borderColor: isActive ? theme.swatch : "transparent",
                      },
                    ]}
                  >
                    <View
                      style={[styles.swatch, { backgroundColor: theme.swatch }]}
                    />
                    <Text
                      style={[
                        styles.themeLabel,
                        {
                          color: isActive ? theme.swatch : colors.mutedForeground,
                          fontFamily: isActive
                            ? "Inter_600SemiBold"
                            : "Inter_400Regular",
                        },
                      ]}
                    >
                      {theme.label}
                    </Text>
                    {isActive && (
                      <Feather name="check" size={12} color={theme.swatch} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>
        </View>

        {/* Font size */}
        <View style={styles.section}>
          <SectionLabel label="READING SIZE" />
          <Card>
            <View style={styles.fontSizeRow}>
              {FONT_SIZES.map(({ key, label }) => (
                <TouchableOpacity
                  key={key}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setFontSize(key);
                  }}
                  style={[
                    styles.fontSizeBtn,
                    {
                      backgroundColor:
                        fontSize === key ? colors.primary : colors.secondary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.fontSizeBtnLabel,
                      {
                        color:
                          fontSize === key
                            ? colors.primaryForeground
                            : colors.mutedForeground,
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.fontSizePreview, { color: colors.text }]}>
              The quick brown fox jumps over the lazy dog.
            </Text>
          </Card>
        </View>

        {/* Data */}
        <View style={styles.section}>
          <SectionLabel label="DATA" />
          <Card>
            <Row icon="share" label="Export Knowledge Base" onPress={handleExport} />
            <Row icon="trash-2" label="Clear All Data" onPress={handleClearAll} danger last />
          </Card>
        </View>

        {/* About */}
        <View style={styles.section}>
          <SectionLabel label="ABOUT" />
          <Card>
            <Row icon="info" label="Knowledge Base" right={
              <Text style={[styles.version, { color: colors.mutedForeground }]}>v1.0</Text>
            } last />
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    gap: 4,
  },
  bigTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  section: {
    gap: 8,
    paddingHorizontal: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    paddingLeft: 4,
  },
  card: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  themeGrid: {
    padding: 12,
    gap: 8,
  },
  themeChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    gap: 8,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  themeLabel: {
    fontSize: 14,
    flex: 1,
  },
  fontSizeRow: {
    flexDirection: "row",
    padding: 12,
    gap: 6,
  },
  fontSizeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  fontSizeBtnLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  fontSizePreview: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  version: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
