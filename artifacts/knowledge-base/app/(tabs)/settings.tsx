import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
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
import { BlobBackground } from "@/components/BlobBackground";
import { HamburgerButton } from "@/components/HamburgerButton";
import { useKB } from "@/context/KnowledgeBaseContext";
import { useColors } from "@/hooks/useColors";
import { THEME_KEYS, ThemeKey } from "@/constants/colors";
import colorsConfig from "@/constants/colors";

const FONT_SCALE_MAP: Record<string, number> = {
  xs: 11,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 20,
};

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
  loading,
}: {
  icon: string;
  label: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  last?: boolean;
  loading?: boolean;
}) {
  const colors = useColors();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress || loading}
      style={[
        styles.row,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      ]}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.rowIcon,
          {
            backgroundColor: danger
              ? `${colors.destructive}15`
              : `${colors.primary}15`,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={danger ? colors.destructive : colors.primary}
          />
        ) : (
          <Feather
            name={icon as any}
            size={16}
            color={danger ? colors.destructive : colors.primary}
          />
        )}
      </View>
      <Text
        style={[
          styles.rowLabel,
          { color: danger ? colors.destructive : colors.text },
        ]}
      >
        {label}
      </Text>
      {right ?? (onPress && !loading ? (
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      ) : null)}
    </TouchableOpacity>
  );
}

/** Custom in-app confirmation dialog — works on web + native (Alert.alert is blocked in iframes) */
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
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.modalBackdrop} onPress={onCancel}>
        <Pressable
          style={[
            styles.modalBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[styles.modalTitle, { color: colors.text }]}>
            {title}
          </Text>
          <Text style={[styles.modalMessage, { color: colors.mutedForeground }]}>
            {message}
          </Text>
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[
                styles.modalBtn,
                { backgroundColor: colors.secondary },
              ]}
              onPress={onCancel}
            >
              <Text
                style={[styles.modalBtnText, { color: colors.text }]}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.modalBtn,
                {
                  backgroundColor: danger
                    ? colors.destructive
                    : colors.primary,
                },
              ]}
              onPress={onConfirm}
            >
              <Text
                style={[
                  styles.modalBtnText,
                  {
                    color: danger
                      ? colors.destructiveForeground ?? "#fff"
                      : colors.primaryForeground,
                  },
                ]}
              >
                {confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { themeKey, setThemeKey, fontSize, setFontSize, exportTopics, importTopics, topics } =
    useKB();

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [showImportSuccess, setShowImportSuccess] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleExport = async () => {
    try {
      const data = exportTopics();
      await Share.share({
        message: data,
        title: "Knowledge Base Export",
      });
    } catch {
      // silently ignore share cancel
    }
  };

  const handleClearConfirmed = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
      () => {}
    );
    importTopics([]);
    setShowClearConfirm(false);
  };

  const handleImport = async () => {
    setImportError(null);
    setImporting(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        setImporting(false);
        return;
      }

      const asset = result.assets[0];
      // Read the file — fetch works on both web and native (Expo)
      const response = await fetch(asset.uri);
      const text = await response.text();

      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        setImportError("Invalid JSON file. Could not parse.");
        setImporting(false);
        return;
      }

      if (!Array.isArray(parsed)) {
        setImportError(
          "File must be a JSON array of topics (as exported from this app)."
        );
        setImporting(false);
        return;
      }

      importTopics(parsed as any);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      setShowImportSuccess(true);
      setTimeout(() => setShowImportSuccess(false), 2500);
    } catch (e) {
      setImportError("Could not read the file. Please try again.");
    }
    setImporting(false);
  };

  const FONT_SIZES: Array<{
    key: "xs" | "sm" | "base" | "lg" | "xl";
    label: string;
  }> = [
    { key: "xs", label: "XS" },
    { key: "sm", label: "S" },
    { key: "base", label: "M" },
    { key: "lg", label: "L" },
    { key: "xl", label: "XL" },
  ];

  function countAll(ts: typeof topics): number {
    return ts.reduce((sum, t) => sum + 1 + countAll(t.children), 0);
  }
  const totalTopics = countAll(topics);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <BlobBackground />
      <ConfirmModal
        visible={showClearConfirm}
        title="Clear All Data"
        message="This will permanently delete all topics and their content. This cannot be undone."
        confirmLabel="Clear All"
        danger
        onConfirm={handleClearConfirmed}
        onCancel={() => setShowClearConfirm(false)}
      />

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
          <View style={styles.headerRow}>
            <HamburgerButton />
            <Text style={[styles.bigTitle, { color: colors.text }]}>
              Settings
            </Text>
          </View>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {totalTopics} topic{totalTopics !== 1 ? "s" : ""} in your knowledge
            base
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
                      Haptics.selectionAsync().catch(() => {});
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
                          color: isActive
                            ? theme.swatch
                            : colors.mutedForeground,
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
                    Haptics.selectionAsync().catch(() => {});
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
            <Text
              style={[
                styles.fontSizePreview,
                {
                  color: colors.text,
                  fontSize: FONT_SCALE_MAP[fontSize] ?? 15,
                  lineHeight: (FONT_SCALE_MAP[fontSize] ?? 15) * 1.6,
                },
              ]}
            >
              The quick brown fox jumps over the lazy dog.
            </Text>
          </Card>
        </View>

        {/* Data */}
        <View style={styles.section}>
          <SectionLabel label="DATA" />
          <Card>
            <Row
              icon="share"
              label="Export as JSON"
              onPress={handleExport}
            />
            <Row
              icon="download"
              label={importing ? "Importing…" : "Import from JSON"}
              onPress={handleImport}
              loading={importing}
            />
            {importError ? (
              <View
                style={[
                  styles.infoRow,
                  { backgroundColor: `${colors.destructive}10` },
                ]}
              >
                <Feather
                  name="alert-circle"
                  size={14}
                  color={colors.destructive}
                />
                <Text
                  style={[styles.infoText, { color: colors.destructive }]}
                >
                  {importError}
                </Text>
              </View>
            ) : null}
            {showImportSuccess ? (
              <View
                style={[
                  styles.infoRow,
                  { backgroundColor: `${colors.primary}10` },
                ]}
              >
                <Feather name="check-circle" size={14} color={colors.primary} />
                <Text
                  style={[styles.infoText, { color: colors.primary }]}
                >
                  Import successful!
                </Text>
              </View>
            ) : null}
            <Row
              icon="trash-2"
              label="Clear All Data"
              onPress={() => setShowClearConfirm(true)}
              danger
              last
            />
          </Card>
        </View>

        {/* About */}
        <View style={styles.section}>
          <SectionLabel label="ABOUT" />
          <Card>
            <Row
              icon="info"
              label="Knowledge Base"
              right={
                <Text
                  style={[styles.version, { color: colors.mutedForeground }]}
                >
                  v1.0
                </Text>
              }
              last
            />
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, gap: 4 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  bigTitle: { fontSize: 28, fontFamily: "Inter_700Bold", flex: 1 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular" },
  section: { gap: 8, paddingHorizontal: 16 },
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
  themeGrid: { padding: 12, gap: 8 },
  themeChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    gap: 8,
  },
  swatch: { width: 14, height: 14, borderRadius: 7 },
  themeLabel: { fontSize: 14, flex: 1 },
  fontSizeRow: { flexDirection: "row", padding: 12, gap: 6 },
  fontSizeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  fontSizeBtnLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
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
  rowLabel: { fontSize: 15, fontFamily: "Inter_500Medium", flex: 1 },
  version: { fontSize: 14, fontFamily: "Inter_400Regular" },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 10,
    marginBottom: 4,
    borderRadius: 8,
  },
  infoText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalBox: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 24,
    gap: 12,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalMessage: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  modalButtons: { flexDirection: "row", gap: 10, marginTop: 8 },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  modalBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
