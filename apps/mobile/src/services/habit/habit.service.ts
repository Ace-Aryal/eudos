import { apiClient, type ApiResponse } from "@/lib/api-client";
import { HABIT_API_ENDPOINTS } from "@/constants/api.constants";
import type { Habit, HabitListParams, Paginated } from "./habit.types";
import type { CreateHabitInput, UpdateHabitInput } from "./habit.validation";

export class HabitService {
  static async list(params?: HabitListParams): Promise<Paginated<Habit>> {
    const { data } = await apiClient.get<ApiResponse<Paginated<Habit>>>(HABIT_API_ENDPOINTS.LIST, {
      params,
    });
    return data.data;
  }

  static async getById(id: string): Promise<Habit> {
    const { data } = await apiClient.get<ApiResponse<Habit>>(HABIT_API_ENDPOINTS.DETAIL(id));
    return data.data;
  }

  static async create(input: CreateHabitInput): Promise<Habit> {
    const { data } = await apiClient.post<ApiResponse<Habit>>(HABIT_API_ENDPOINTS.CREATE, input);
    return data.data;
  }

  static async update(id: string, input: UpdateHabitInput): Promise<Habit> {
    const { data } = await apiClient.patch<ApiResponse<Habit>>(
      HABIT_API_ENDPOINTS.UPDATE(id),
      input,
    );
    return data.data;
  }

  static async remove(id: string): Promise<void> {
    await apiClient.delete(HABIT_API_ENDPOINTS.DELETE(id));
  }
}
