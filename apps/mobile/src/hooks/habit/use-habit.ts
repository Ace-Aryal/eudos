import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HabitService, type HabitListParams, type UpdateHabitInput } from "@/services/habit";

export const habitKeys = {
  all: ["habits"] as const,
  lists: () => [...habitKeys.all, "list"] as const,
  list: (params?: HabitListParams) => [...habitKeys.lists(), params] as const,
  detail: (id: string) => [...habitKeys.all, "detail", id] as const,
};

export function useHabits(params?: HabitListParams) {
  return useQuery({ queryKey: habitKeys.list(params), queryFn: () => HabitService.list(params) });
}

export function useHabit(id: string) {
  return useQuery({ queryKey: habitKeys.detail(id), queryFn: () => HabitService.getById(id) });
}

export function useCreateHabit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: HabitService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: habitKeys.lists() }),
  });
}

export function useUpdateHabit(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateHabitInput) => HabitService.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: habitKeys.all }),
  });
}

export function useDeleteHabit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: HabitService.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: habitKeys.lists() }),
  });
}
