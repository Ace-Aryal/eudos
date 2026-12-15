import { ActivityIndicator, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/hooks/theme/use-theme";

export function Loading() {
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center">
      <ActivityIndicator color={colors.mutedForeground} />
    </View>
  );
}

/** Placeholder rows for lists while the first page loads. */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View className="gap-3 py-4">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-16 w-full rounded-lg" />
      ))}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View className="flex-1 items-center justify-center gap-3">
      <Text className="text-center text-destructive">{message}</Text>
      {onRetry ? (
        <Button variant="outline" onPress={onRetry}>
          <Text>Try again</Text>
        </Button>
      ) : null}
    </View>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <View className="flex-1 items-center justify-center gap-1">
      <Text variant="large">{title}</Text>
      {description ? (
        <Text variant="muted" className="text-center">
          {description}
        </Text>
      ) : null}
    </View>
  );
}
