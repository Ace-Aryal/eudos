import { FlatList, Text, View } from "react-native";
import { Link } from "expo-router";
import { EmptyState, ErrorState, Loading } from "@/components/common/States";
import { useHabits } from "@/hooks/habit/use-habit";
import { getApiError } from "@/lib/api-client";
import { HabitCard } from "./HabitCard";

export function HabitList() {
  const { data, isPending, error, refetch, isRefetching } = useHabits();

  if (isPending) return <Loading />;
  if (error) return <ErrorState message={getApiError(error).message} onRetry={refetch} />;

  return (
    <View className="flex-1">
      <View className="flex-row items-center justify-between py-4">
        <Text className="text-2xl font-bold text-foreground">Habits</Text>
        <Link href="/habits/new" className="font-semibold text-primary">
          + New
        </Link>
      </View>
      <FlatList
        data={data.items}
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
    </View>
  );
}
