import { View } from "react-native";
import { Screen } from "@/components/common/Screen";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { settings } from "@/config/settings";
import { useTheme } from "@/hooks/theme/use-theme";

export default function SettingsScreen() {
  const { scheme, setColorScheme } = useTheme();
  return (
    <Screen className="gap-4 pt-4">
      <Text variant="h3">Settings</Text>
      <View className="flex-row items-center justify-between">
        <Label nativeID="dark-mode">Dark mode</Label>
        <Switch
          aria-labelledby="dark-mode"
          checked={scheme === "dark"}
          onCheckedChange={(checked) => setColorScheme(checked ? "dark" : "light")}
        />
      </View>
      <Text variant="muted">API: {settings.env.apiUrl}</Text>
    </Screen>
  );
}
