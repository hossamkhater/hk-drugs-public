/**
 * HK Public Drug & Cosmetics Price Guide - Design System & Theme Tokens
 *
 * Deep Navy & Mint Teal semantic identity supporting Light and Dark modes.
 */

export const THEME_STORAGE_KEY = "hk_public_theme";

export const THEME_COLORS = {
  light: {
    background: "#F4F7F6",
    surface: "#FFFFFF",
    surfaceElevated: "#FFFFFF",
    primary: "#0F2942",
    accent: "#14B8A6",
    accentSoft: "#5EEAD4",
    accentInk: "#0F766E",
    muted: "#E9F0F0",
    border: "#D8E3E6",
    text: "#0F2942",
    textMuted: "#64748B",
    success: "#10B981",
    danger: "#EF4444",
  },
  dark: {
    background: "#0B1B2B",
    surface: "#0F2942",
    surfaceElevated: "#132C4A",
    primary: "#0F2942",
    accent: "#14B8A6",
    accentSoft: "#5EEAD4",
    accentInk: "#5EEAD4",
    muted: "#16324F",
    border: "#1E3A5F",
    text: "#F8FAFC",
    textMuted: "#94A3B8",
    success: "#34D399",
    danger: "#F87171",
  },
} as const;

export const THEME_SPACING = {
  touchMin: "44px",
  touchTarget: "48px",
  touchLarge: "56px",
  headerHeight: "64px",
  bottomBarHeight: "72px",
  gutter: "16px",
} as const;
