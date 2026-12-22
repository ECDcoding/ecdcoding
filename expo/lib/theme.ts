import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Idea: the board for today's grade. Lexend type; motion settles like chalk put down.
// The logo's brace orange, for the braces round a counting range only.
export const braceOrange = "#ff8a5c";

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#395b50",
    foreground: "#f4f6ef",
    card: "#426558",
    cardForeground: "#f4f6ef",
    primary: "#86ec65",
    primaryForeground: "#10261c",
    secondary: "#456459",
    secondaryForeground: "#f4f6ef",
    muted: "#456459",
    mutedForeground: "#d3ded8",
    destructive: "#ff8a7a",
    destructiveForeground: "#3a0a05",
    border: "#527064",
    input: "#456459",
  },
  dark: {
    background: "#1d3029",
    foreground: "#f4f6ef",
    card: "#274038",
    cardForeground: "#f4f6ef",
    primary: "#86ec65",
    primaryForeground: "#10261c",
    secondary: "#2a3f37",
    secondaryForeground: "#f4f6ef",
    muted: "#2a3f37",
    mutedForeground: "#a9bdb3",
    destructive: "#ff8a7a",
    destructiveForeground: "#3a0a05",
    border: "#364c43",
    input: "#2a3f37",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
