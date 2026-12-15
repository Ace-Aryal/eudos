import type { ReactNode } from "react";
import { ThemeProvider } from "expo-router/react-navigation";
import { QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useTheme } from "@/hooks/theme/use-theme";
import { queryClient } from "@/lib/query-client";
import { NAV_THEME } from "@/lib/theme";

/**
 * App-wide providers, outermost first. GestureHandlerRootView must wrap everything that uses
 * gestures (swipeables, bottom sheets, pan/drag), so it sits at the very top.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const { scheme } = useTheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider value={NAV_THEME[scheme]}>{children}</ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
