import { FlatList, View } from "react-native";
import { Link } from "expo-router";
import { Plus } from "lucide-react-native";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useHabits } from "@/hooks/habit/use-habit";
import { getApiError } from "@/lib/api-client";
import type { Habit } from "@/services/habit";
import { HabitCard } from "./HabitCard";

export function HabitList() {
  const { data, isPending, error, refetch, isRefetching } = useHabits();

  return (
    <View className="flex-1">
      <View className="flex-row items-center justify-between py-4">
        <Text variant="h3">Habits</Text>
        <Link href="/habits/new" asChild>
          <Button size="sm">
            <Icon as={Plus} />
            <Text>New</Text>
          </Button>
        </Link>
      </View>
      <HabitListBody
        data={data?.items}
        isPending={isPending}
        error={error}
        refetch={refetch}
        isRefetching={isRefetching}
      />
    </View>
  );
}

type HabitListBodyProps = {
  data: Habit[] | undefined;
  isPending: boolean;
  error: Error | null;
  refetch: () => void;
  isRefetching: boolean;
};

function HabitListBody({ data, isPending, error, refetch, isRefetching }: HabitListBodyProps) {
  if (isPending) return <ListSkeleton />;
  if (error) return <ErrorState message={getApiError(error).message} onRetry={refetch} />;

  return (
    <FlatList
      data={data}
      keyExtractor={(habit) => habit.id}
      renderItem={({ item }) => <HabitCard habit={item} />}
      ItemSeparatorComponent={() => <View className="h-3" />}
      ListEmptyComponent={
        <EmptyState
          title="No habits yet"
          description="Create your first habit to start tracking."
        />
      }
      contentContainerClassName="grow pb-8"
      refreshing={isRefetching}
      onRefresh={refetch}
    />
  );
}
