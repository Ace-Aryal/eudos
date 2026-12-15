import { useColorScheme } from "nativewind";
import { THEME } from "@/lib/theme";

/**
 * Current color scheme plus the matching raw colors, for props that can't take a className
 * (tab bar tint, placeholderTextColor, ActivityIndicator color, status bar).
 */
export function useTheme() {
  const { colorScheme, setColorScheme, toggleColorScheme } = useColorScheme();
  const scheme: keyof typeof THEME = colorScheme === "dark" ? "dark" : "light";
  return { scheme, colors: THEME[scheme], setColorScheme, toggleColorScheme };
}
