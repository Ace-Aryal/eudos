import { z } from "zod";

export const createHabitSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  description: z.string().trim().max(500).optional(),
});

export type CreateHabitInput = z.infer<typeof createHabitSchema>;

export const updateHabitSchema = createHabitSchema.partial();

export type UpdateHabitInput = z.infer<typeof updateHabitSchema>;
