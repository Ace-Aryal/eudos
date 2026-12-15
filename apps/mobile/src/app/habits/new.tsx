import { View } from "react-native";
import { CreateHabitForm } from "@/components/habits/CreateHabitForm";

export default function NewHabitScreen() {
  return (
    <View className="flex-1 bg-background px-4">
      <CreateHabitForm />
    </View>
  );
}
