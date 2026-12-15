import { AxiosError, create, type AxiosInstance } from "axios";
import { settings } from "@/config/settings";

/** Success envelope returned by every backend endpoint. */
export type ApiResponse<T> = {
  success: true;
  message: string | null;
  data: T;
};

/** Error envelope returned by the backend's error handlers. */
export type ApiErrorResponse = {
  success: false;
  message: string;
  error?: { code?: string; [key: string]: unknown };
};

export type ApiError = {
  status: number | null;
  code: string;
  message: string;
};

export const apiClient: AxiosInstance = create({
  baseURL: settings.env.apiUrl,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

// Auth: when login exists, attach the token from expo-secure-store in a request interceptor here.

/** Normalises any thrown value into an `ApiError` that UI code can show. */
export function getApiError(error: unknown): ApiError {
  if (!(error instanceof AxiosError)) {
    return { status: null, code: "UNKNOWN", message: "Something went wrong" };
  }
  if (!error.response) {
    return { status: null, code: "NETWORK_ERROR", message: "Can't reach the server" };
  }

  const body = error.response.data as Partial<ApiErrorResponse> | undefined;
  return {
    status: error.response.status,
    code: body?.error?.code ?? "HTTP_ERROR",
    message: body?.message ?? error.message,
  };
}
