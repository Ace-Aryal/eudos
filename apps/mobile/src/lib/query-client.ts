import { QueryClient } from "@tanstack/react-query";
import { settings } from "@/config/settings";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: settings.query.staleTimeMs, retry: settings.query.retry },
  },
});
