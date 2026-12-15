# Config and environment variables

Read this when adding or reading an environment variable or setting.

## API (`apps/api`)

`app/settings.py` is the **only** module that reads the environment. It's a `pydantic-settings` class that loads `apps/api/.env`, validates at startup, and fails fast with the missing/invalid keys.

```python
from app.settings import settings

settings.DATABASE_URL
```

Adding a variable:

1. Add a typed field to `Settings` (with a default only when a safe one exists). Use a `field_validator` for parsing (see `CORS_ORIGINS`).
2. Add it to `apps/api/.env.example` with a placeholder and a one-line comment.
3. Tell the user to set it in their `.env` and in production.
4. Read it as `settings.YOUR_VARIABLE`. Never `os.environ` elsewhere (tests' `conftest.py` excepted).

## Mobile (`apps/mobile`)

`src/config/settings.ts` is the **only** file that reads `process.env`.

```ts
import { settings } from "@/config/settings";

settings.env.apiUrl;
```

Adding a variable:

1. Name it `EXPO_PUBLIC_*` and read it in `settings.ts` literally (`process.env.EXPO_PUBLIC_X`). Dynamic access (`process.env[name]`) is not inlined and is `undefined` at runtime.
2. Add it to `apps/mobile/.env.example`.
3. Restart Metro; values are inlined into the bundle at build time.

`EXPO_PUBLIC_*` values ship inside the app, so **anyone can read them**. Never put secrets there; secrets stay on the API. Per-user secrets (tokens) go in `expo-secure-store`, not AsyncStorage.
