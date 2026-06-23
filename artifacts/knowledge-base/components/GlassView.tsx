import { BlurView } from "expo-blur";
import React from "react";
import {
  Platform,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface GlassViewProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tint?: "light" | "dark" | "default" | "systemChromeMaterial" | "systemMaterial" | "systemThickMaterial" | "systemThinMaterial" | "systemUltraThinMaterial";
  borderRadius?: number;
  borderWidth?: number;
}

export function GlassView({
  children,
  style,
  intensity = 70,
  tint,
  borderRadius,
  borderWidth = 1,
}: GlassViewProps) {
  const colors = useColors();
  const resolvedTint = tint ?? (colors.background === "#F9FAFB" || !colors.background.startsWith("#0") ? "light" : "dark");
  const isDark = resolvedTint === "dark";

  if (Platform.OS === "ios") {
    return (
      <BlurView
        intensity={intensity}
        tint={resolvedTint as any}
        style={[
          {
            borderRadius: borderRadius ?? 0,
            overflow: "hidden",
            borderWidth,
            borderColor: isDark
              ? "rgba(255,255,255,0.12)"
              : "rgba(0,0,0,0.08)",
          },
          style,
        ]}
      >
        {children}
      </BlurView>
    );
  }

  return (
    <View
      style={[
        {
          borderRadius: borderRadius ?? 0,
          overflow: "hidden",
          backgroundColor: isDark
            ? "rgba(30,30,40,0.92)"
            : "rgba(255,255,255,0.92)",
          borderWidth,
          borderColor: isDark
            ? "rgba(255,255,255,0.12)"
            : "rgba(0,0,0,0.08)",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function GlassHeader({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useColors();
  const isDark = colors.isDark ?? false;

  if (Platform.OS === "ios") {
    return (
      <BlurView
        intensity={80}
        tint={isDark ? "dark" : "light"}
        style={[styles.header, style]}
      >
        {children}
      </BlurView>
    );
  }

  return (
    <View
      style={[
        styles.header,
        { backgroundColor: colors.surface, borderBottomColor: colors.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.15)",
  },
});
