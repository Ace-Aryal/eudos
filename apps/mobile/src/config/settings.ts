/**
 * The only file that reads `process.env`. Everything else imports `settings`.
 * `EXPO_PUBLIC_*` values are inlined into the bundle at build time: they are public, never secrets.
 */
export const settings = {
  env: {
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000/api/v1",
  },
  query: {
    staleTimeMs: 30_000,
    retry: 1,
  },
} as const;
