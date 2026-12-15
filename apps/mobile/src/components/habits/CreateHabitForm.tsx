import { Text, View } from "react-native";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { useCreateHabit } from "@/hooks/habit/use-habit";
import { getApiError } from "@/lib/api-client";
import { createHabitSchema, type CreateHabitInput } from "@/services/habit";

export function CreateHabitForm() {
  const createHabit = useCreateHabit();
  const { control, handleSubmit, formState } = useForm<CreateHabitInput>({
    resolver: zodResolver(createHabitSchema),
    defaultValues: { name: "", description: "" },
  });

  const onSubmit = handleSubmit((values) => {
    createHabit.mutate(values, { onSuccess: () => router.back() });
  });

  return (
    <View className="gap-4 py-4">
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField
            label="Name"
            placeholder="Drink water"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={formState.errors.name?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <TextField
            label="Description"
            placeholder="Optional"
            value={field.value ?? ""}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={formState.errors.description?.message}
          />
        )}
      />
      {createHabit.error ? (
        <Text className="text-danger">{getApiError(createHabit.error).message}</Text>
      ) : null}
      <Button title="Create habit" loading={createHabit.isPending} onPress={() => onSubmit()} />
    </View>
  );
}
