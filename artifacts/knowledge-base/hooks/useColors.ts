import { useContext } from "react";
import { KBContext } from "@/context/KnowledgeBaseContext";
import colors from "@/constants/colors";

/**
 * Returns the design tokens for the current theme.
 *
 * Reads the selected theme from KnowledgeBaseContext when available
 * (covers all 9 themes: paper, night, forest, etc.).
 * Falls back to the light palette before the context is ready.
 */
export function useColors() {
  const kbCtx = useContext(KBContext);
  if (kbCtx) {
    const theme = colors.themes[kbCtx.themeKey] ?? colors.themes.paper;
    return {
      ...theme.colors,
      radius: colors.radius,
      isDark: theme.isDark,
    };
  }
  // Fallback before provider mounts
  return { ...colors.light, radius: colors.radius, isDark: false };
}
