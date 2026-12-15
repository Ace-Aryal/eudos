import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AppProviders } from "@/components/providers/AppProviders";

export default function RootLayout() {
  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="habits/new"
          options={{ presentation: "modal", headerShown: true, title: "New habit" }}
        />
      </Stack>
      <StatusBar style="auto" />
    </AppProviders>
  );
}
