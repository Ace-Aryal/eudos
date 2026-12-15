import { View } from "react-native";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";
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
          <FormField label="Name" nativeID="habit-name" error={formState.errors.name?.message}>
            <Input
              aria-labelledby="habit-name"
              placeholder="Drink water"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          </FormField>
        )}
      />
      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <FormField
            label="Description"
            nativeID="habit-description"
            error={formState.errors.description?.message}
          >
            <Textarea
              aria-labelledby="habit-description"
              placeholder="Optional"
              value={field.value ?? ""}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          </FormField>
        )}
      />
      {createHabit.error ? (
        <Text className="text-destructive">{getApiError(createHabit.error).message}</Text>
      ) : null}
      <Button disabled={createHabit.isPending} onPress={() => onSubmit()}>
        <Text>{createHabit.isPending ? "Creating…" : "Create habit"}</Text>
      </Button>
    </View>
  );
}
