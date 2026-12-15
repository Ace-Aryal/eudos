# Mobile layers

Read this when adding a screen, component, hook, service, or API call.

Stack: Expo SDK 58, Expo Router (file-based, in `src/app/`), NativeWind 4 + React Native Reusables (shadcn-style components), react-native-gesture-handler + Reanimated, lucide icons, TanStack Query 5, axios, Zod 4, react-hook-form.

## The layers

Data flows one way. Each layer only calls the one below it.

```
src/app/ (route)  →  src/components/  →  src/hooks/  →  src/services/  →  src/lib/api-client.ts  →  API
```

| Layer | Location | Responsibility | Must not |
|---|---|---|---|
| Route | `src/app/**.tsx` | Screen options, read route params, render one feature component | Hold UI logic or call the API |
| Component | `src/components/<area>/` | Render UI, handle interaction, call hooks | Call `apiClient` or `fetch` |
| Hook | `src/hooks/<domain>/use-<domain>.ts` | React Query queries/mutations, query keys, invalidation | Render UI |
| Service | `src/services/<domain>/<domain>.service.ts` | One static method per endpoint, unwraps `ApiResponse` | Know about React |
| API client | `src/lib/api-client.ts` | axios instance, auth header, `getApiError` | Be bypassed |

Checklist for a new feature: endpoint constant → types → validation → service → hook → component → route.

**Reference feature: habits** (`services/habit`, `hooks/habit`, `components/habits`, `app/(tabs)/index.tsx`, `app/habits/new.tsx`).

## Folder layout

```
apps/mobile/src/
  app/                      Expo Router routes ONLY (every file is a screen)
    _layout.tsx             root Stack + providers + global.css import
    (tabs)/_layout.tsx      bottom tabs
    (tabs)/index.tsx
    habits/new.tsx          modal
  components/
    ui/                     React Native Reusables primitives (CLI-generated, kebab-case): button, text, input, card…
    common/                 Screen, FormField, States (Loading / ListSkeleton / ErrorState / EmptyState)
    providers/              AppProviders (GestureHandlerRoot, SafeArea, QueryClient, nav ThemeProvider); app-wide contexts
    <feature>/              feature components, e.g. habits/HabitList.tsx
  hooks/<domain>/           React Query hooks
  services/<domain>/        <domain>.service.ts, .types.ts, .validation.ts, index.ts
  hooks/theme/use-theme.ts  current scheme + raw theme colors
  lib/                      api-client, query-client, utils (cn), theme (THEME, NAV_THEME)
  config/settings.ts        the only reader of process.env
  constants/api.constants.ts  endpoint paths
  global.css                Tailwind entry + theme tokens (CSS variables, light/dark)
```

Keep non-route files out of `src/app/`; Expo Router turns every file there into a screen.

## Routes (Expo Router)

```tsx
// src/app/(tabs)/index.tsx
export default function HabitsScreen() {
  return (
    <Screen>
      <HabitList />
    </Screen>
  );
}
```

- Route files `export default` a thin screen. Everything else uses named exports.
- Groups: `(tabs)` for the tab bar; add `(auth)` for signed-out screens when auth arrives, with the redirect in the root `_layout.tsx`.
- Navigate with `<Link href>` or `router.push`/`router.back` from `expo-router`. Typed routes are on, so hrefs are checked by TypeScript.
- Read params with `useLocalSearchParams<{ id: string }>()` in the route and pass them down as props.

## Services

```ts
export class HabitService {
  static async getById(id: string): Promise<Habit> {
    const { data } = await apiClient.get<ApiResponse<Habit>>(HABIT_API_ENDPOINTS.DETAIL(id));
    return data.data;
  }
}
```

- A class with `static` methods named `<Domain>Service`. Always type the call with `ApiResponse<T>` and return `data.data`.
- Paths come from `src/constants/api.constants.ts`, never inline strings.
- Per domain: `<domain>.types.ts` (API shapes, camelCase like the API), `<domain>.validation.ts` (Zod form schemas + inferred types), `index.ts` barrel.

## Hooks (React Query)

```ts
export const habitKeys = {
  all: ["habits"] as const,
  lists: () => [...habitKeys.all, "list"] as const,
  list: (params?: HabitListParams) => [...habitKeys.lists(), params] as const,
  detail: (id: string) => [...habitKeys.all, "detail", id] as const,
};
```

- One file per domain, each with a `<domain>Keys` factory. No inline array keys.
- Names: `useX` / `useXs` for queries, `useCreateX` / `useUpdateX` / `useDeleteX` for mutations.
- Invalidate the narrowest key that is now stale.
- Server state lives in React Query only. No Redux/Zustand. App-wide client state is a context in `components/providers/` with its hook in `hooks/<domain>/`.

## Components

- Named exports, PascalCase file names (`HabitCard.tsx`). Exception: `components/ui/` keeps RNR's kebab-case.
- Build from `components/ui/` (RNR) first. Use `Text` from `@/components/ui/text`, never React Native's.
- Loading, error and empty states with early returns, using `ListSkeleton`/`Loading`, `ErrorState`, `EmptyState` from `components/common/States.tsx`. Show errors with `getApiError(error).message`.
- Forms: react-hook-form + `zodResolver(schema)` + `Controller` around `FormField` + `Input`/`Textarea`. See `CreateHabitForm.tsx`.
- Wrap screens in `Screen` (safe area + background). Lists use `FlatList`, never `ScrollView` + `map`.
- Styling, theming, RNR components and gestures: [styling.md](styling.md).
