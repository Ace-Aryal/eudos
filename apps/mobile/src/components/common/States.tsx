import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";

export function Loading() {
  return (
    <View className="flex-1 items-center justify-center">
      <ActivityIndicator />
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View className="flex-1 items-center justify-center gap-3">
      <Text className="text-center text-danger">{message}</Text>
      {onRetry ? <Button title="Try again" variant="ghost" onPress={onRetry} /> : null}
    </View>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <View className="flex-1 items-center justify-center gap-1">
      <Text className="text-lg font-semibold text-foreground">{title}</Text>
      {description ? <Text className="text-center text-muted">{description}</Text> : null}
    </View>
  );
}
