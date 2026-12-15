export const HEALTH_API_ENDPOINTS = {
  CHECK: "/health",
} as const;

export const HABIT_API_ENDPOINTS = {
  LIST: "/habits",
  CREATE: "/habits",
  DETAIL: (id: string) => `/habits/${id}`,
  UPDATE: (id: string) => `/habits/${id}`,
  DELETE: (id: string) => `/habits/${id}`,
} as const;
