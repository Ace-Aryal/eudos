import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Habit } from "@/services/habit";

export function HabitCard({ habit }: { habit: Habit }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{habit.name}</CardTitle>
        {habit.description ? <CardDescription>{habit.description}</CardDescription> : null}
      </CardHeader>
    </Card>
  );
}
