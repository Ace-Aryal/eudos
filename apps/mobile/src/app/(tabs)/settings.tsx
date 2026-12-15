import { Text } from "react-native";
import { Screen } from "@/components/common/Screen";
import { settings } from "@/config/settings";

export default function SettingsScreen() {
  return (
    <Screen className="gap-2 pt-4">
      <Text className="text-2xl font-bold text-foreground">Settings</Text>
      <Text className="text-muted">API: {settings.env.apiUrl}</Text>
    </Screen>
  );
}
