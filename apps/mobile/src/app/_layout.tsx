import "../global.css";
import { PortalHost } from "@rn-primitives/portal";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AppProviders } from "@/components/providers/AppProviders";
import { useTheme } from "@/hooks/theme/use-theme";

export default function RootLayout() {
  const { scheme } = useTheme();
  return (
    <AppProviders>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="habits/new"
          options={{ presentation: "modal", headerShown: true, title: "New habit" }}
        />
      </Stack>
      {/* Dialogs, popovers and other RNR overlays render here. Keep it last. */}
      <PortalHost />
    </AppProviders>
  );
}
