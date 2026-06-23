export type ThemeKey =
  | "paper"
  | "night"
  | "forest"
  | "cyberpunk"
  | "sunset"
  | "ocean"
  | "rose"
  | "dracula"
  | "ember";

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  muted: string;
  mutedForeground: string;
  border: string;
  accent: string;
  accentForeground: string;
  card: string;
  cardForeground: string;
  destructive: string;
  destructiveForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  input: string;
  tint: string;
  // Legacy
  text2: string;
}

export interface Theme {
  label: string;
  swatch: string;
  isDark: boolean;
  colors: ThemeColors;
}

const themes: Record<ThemeKey, Theme> = {
  paper: {
    label: "Paper",
    swatch: "#2563EB",
    isDark: false,
    colors: {
      background: "#F9FAFB",
      surface: "#FFFFFF",
      surfaceElevated: "#FFFFFF",
      text: "#1F2937",
      muted: "#F3F4F6",
      mutedForeground: "#6B7280",
      border: "#E5E7EB",
      accent: "#2563EB",
      accentForeground: "#FFFFFF",
      card: "#FFFFFF",
      cardForeground: "#1F2937",
      destructive: "#EF4444",
      destructiveForeground: "#FFFFFF",
      primary: "#2563EB",
      primaryForeground: "#FFFFFF",
      secondary: "#F3F4F6",
      secondaryForeground: "#1F2937",
      input: "#E5E7EB",
      tint: "#2563EB",
      text2: "#6B7280",
    },
  },
  night: {
    label: "Night",
    swatch: "#60A5FA",
    isDark: true,
    colors: {
      background: "#0F172A",
      surface: "#1E293B",
      surfaceElevated: "#253347",
      text: "#F1F5F9",
      muted: "#1E293B",
      mutedForeground: "#94A3B8",
      border: "#334155",
      accent: "#60A5FA",
      accentForeground: "#0F172A",
      card: "#1E293B",
      cardForeground: "#F1F5F9",
      destructive: "#F87171",
      destructiveForeground: "#0F172A",
      primary: "#60A5FA",
      primaryForeground: "#0F172A",
      secondary: "#1E293B",
      secondaryForeground: "#F1F5F9",
      input: "#334155",
      tint: "#60A5FA",
      text2: "#94A3B8",
    },
  },
  forest: {
    label: "Forest",
    swatch: "#059669",
    isDark: false,
    colors: {
      background: "#ECFDF5",
      surface: "#D1FAE5",
      surfaceElevated: "#FFFFFF",
      text: "#064E3B",
      muted: "#A7F3D0",
      mutedForeground: "#059669",
      border: "#6EE7B7",
      accent: "#059669",
      accentForeground: "#FFFFFF",
      card: "#FFFFFF",
      cardForeground: "#064E3B",
      destructive: "#EF4444",
      destructiveForeground: "#FFFFFF",
      primary: "#059669",
      primaryForeground: "#FFFFFF",
      secondary: "#A7F3D0",
      secondaryForeground: "#064E3B",
      input: "#6EE7B7",
      tint: "#059669",
      text2: "#059669",
    },
  },
  cyberpunk: {
    label: "Cyberpunk",
    swatch: "#FF006E",
    isDark: true,
    colors: {
      background: "#0F0E17",
      surface: "#23212D",
      surfaceElevated: "#2E2B3A",
      text: "#FFFFFE",
      muted: "#23212D",
      mutedForeground: "#A7A9BE",
      border: "#FF8906",
      accent: "#FF006E",
      accentForeground: "#FFFFFE",
      card: "#23212D",
      cardForeground: "#FFFFFE",
      destructive: "#FF006E",
      destructiveForeground: "#FFFFFE",
      primary: "#FF006E",
      primaryForeground: "#FFFFFE",
      secondary: "#2E2B3A",
      secondaryForeground: "#FFFFFE",
      input: "#3D3A4F",
      tint: "#FF006E",
      text2: "#A7A9BE",
    },
  },
  sunset: {
    label: "Sunset",
    swatch: "#F97316",
    isDark: false,
    colors: {
      background: "#FFF7ED",
      surface: "#FFEDD5",
      surfaceElevated: "#FFFFFF",
      text: "#7C2D12",
      muted: "#FED7AA",
      mutedForeground: "#C2410C",
      border: "#FDBA74",
      accent: "#F97316",
      accentForeground: "#FFFFFF",
      card: "#FFFFFF",
      cardForeground: "#7C2D12",
      destructive: "#EF4444",
      destructiveForeground: "#FFFFFF",
      primary: "#F97316",
      primaryForeground: "#FFFFFF",
      secondary: "#FED7AA",
      secondaryForeground: "#7C2D12",
      input: "#FDBA74",
      tint: "#F97316",
      text2: "#C2410C",
    },
  },
  ocean: {
    label: "Ocean",
    swatch: "#0284C7",
    isDark: false,
    colors: {
      background: "#ECFEFF",
      surface: "#CFFAFE",
      surfaceElevated: "#FFFFFF",
      text: "#083344",
      muted: "#A5F3FC",
      mutedForeground: "#0E7490",
      border: "#67E8F9",
      accent: "#0284C7",
      accentForeground: "#FFFFFF",
      card: "#FFFFFF",
      cardForeground: "#083344",
      destructive: "#EF4444",
      destructiveForeground: "#FFFFFF",
      primary: "#0284C7",
      primaryForeground: "#FFFFFF",
      secondary: "#A5F3FC",
      secondaryForeground: "#083344",
      input: "#67E8F9",
      tint: "#0284C7",
      text2: "#0E7490",
    },
  },
  rose: {
    label: "Rose",
    swatch: "#E11D48",
    isDark: false,
    colors: {
      background: "#FFF1F2",
      surface: "#FFE4E6",
      surfaceElevated: "#FFFFFF",
      text: "#881337",
      muted: "#FECDD3",
      mutedForeground: "#BE123C",
      border: "#FDA4AF",
      accent: "#E11D48",
      accentForeground: "#FFFFFF",
      card: "#FFFFFF",
      cardForeground: "#881337",
      destructive: "#EF4444",
      destructiveForeground: "#FFFFFF",
      primary: "#E11D48",
      primaryForeground: "#FFFFFF",
      secondary: "#FECDD3",
      secondaryForeground: "#881337",
      input: "#FDA4AF",
      tint: "#E11D48",
      text2: "#BE123C",
    },
  },
  dracula: {
    label: "Dracula",
    swatch: "#FF79C6",
    isDark: true,
    colors: {
      background: "#282A36",
      surface: "#44475A",
      surfaceElevated: "#50536A",
      text: "#F8F8F2",
      muted: "#44475A",
      mutedForeground: "#BD93F9",
      border: "#6272A4",
      accent: "#FF79C6",
      accentForeground: "#282A36",
      card: "#44475A",
      cardForeground: "#F8F8F2",
      destructive: "#FF5555",
      destructiveForeground: "#282A36",
      primary: "#FF79C6",
      primaryForeground: "#282A36",
      secondary: "#50536A",
      secondaryForeground: "#F8F8F2",
      input: "#6272A4",
      tint: "#FF79C6",
      text2: "#BD93F9",
    },
  },
  ember: {
    label: "Ember",
    swatch: "#FF4000",
    isDark: true,
    colors: {
      background: "#1C1917",
      surface: "#292524",
      surfaceElevated: "#3A3533",
      text: "#F5F5F4",
      muted: "#292524",
      mutedForeground: "#A8A29E",
      border: "#44403C",
      accent: "#FF4000",
      accentForeground: "#1C1917",
      card: "#292524",
      cardForeground: "#F5F5F4",
      destructive: "#EF4444",
      destructiveForeground: "#FFFFFF",
      primary: "#FF4000",
      primaryForeground: "#1C1917",
      secondary: "#3A3533",
      secondaryForeground: "#F5F5F4",
      input: "#44403C",
      tint: "#FF4000",
      text2: "#A8A29E",
    },
  },
};

export const THEME_KEYS = Object.keys(themes) as ThemeKey[];

const colors = {
  light: themes.paper.colors,
  dark: themes.night.colors,
  radius: 12,
  themes,
};

export default colors;
