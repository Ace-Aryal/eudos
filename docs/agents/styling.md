# Styling (NativeWind)

Read this when building or restyling UI.

NativeWind 4 lets you use Tailwind classes on React Native components through `className`. It runs on **Tailwind CSS 3** (`tailwind.config.js`), not Tailwind 4. Don't upgrade Tailwind or switch to NativeWind 5 without a deliberate migration.

## How it's wired

| File | Role |
|---|---|
| `tailwind.config.js` | `content` globs, `nativewind/preset`, design tokens |
| `src/global.css` | `@tailwind` directives; imported once in `src/app/_layout.tsx` |
| `babel.config.js` | `jsxImportSource: "nativewind"` + `nativewind/babel` |
| `metro.config.js` | `withNativeWind(config, { input: "./src/global.css" })` |
| `nativewind-env.d.ts` | Types for `className` on RN components |

After changing `tailwind.config.js`, babel or metro config, restart with a clean cache: `pnpm start -c` (in `apps/mobile`).

## Rules

- Use **design tokens** from `tailwind.config.js` (`bg-primary`, `text-foreground`, `text-muted`, `border-border`, `bg-surface`, `text-danger`). Add a token there instead of writing a hex value in a component.
- Merge classes with `cn()` from `@/lib/cn`. Components that accept styling take a `className` prop and put it last.
- Variants are a lookup map (see `VARIANTS` in `components/ui/Button.tsx`), not nested ternaries.
- Class names must be complete strings (`"bg-primary"`), never built (`` `bg-${color}` ``); Tailwind can't see built names.
- Interaction states: `active:` for pressed. RN has no `hover:` on native.
- `style={}` is only for values that are truly dynamic at runtime (animated values, computed sizes).
- Some third-party props need a raw color, not a class (`placeholderTextColor`, `tabBarActiveTintColor`). Use the token's hex value there.
- Prettier sorts class names (`prettier-plugin-tailwindcss`); run `pnpm format` in `apps/mobile`.

## Primitives

`components/ui/` holds reusable, data-free building blocks (`Button`, `TextField`). Check there before writing a new one; add to it when a pattern repeats a third time.
