import { Text, View } from "react-native";
import type { Habit } from "@/services/habit";

export function HabitCard({ habit }: { habit: Habit }) {
  return (
    <View className="rounded-2xl border border-border bg-surface p-4">
      <Text className="text-base font-semibold text-foreground">{habit.name}</Text>
      {habit.description ? <Text className="mt-1 text-muted">{habit.description}</Text> : null}
    </View>
  );
}
