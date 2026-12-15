# Getting started

From a fresh clone to the mobile app showing data from the API in about ten minutes.

## 1. Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | 22+ (26 tested) | https://nodejs.org |
| pnpm | 12 | `corepack enable` (uses the version pinned in `apps/mobile/package.json`) |
| uv | latest | `curl -LsSf https://astral.sh/uv/install.sh \| sh` (it installs Python 3.14 for you) |
| Expo Go | latest | App Store / Play Store on your phone, or an Android emulator / iOS simulator |
| Neon account | — | https://neon.tech (free tier is plenty) |

## 2. Install dependencies

The apps are independent, so each installs on its own:

```bash
cd apps/api && uv sync          # API: creates apps/api/.venv with runtime + dev deps
cd ../mobile && pnpm install    # mobile
```

## 3. Create the database (Neon)

1. Create a Neon project. Create a branch named `dev` for local work so you never point development at production data.
2. **Connect** → copy the **pooled** connection string. It looks like
   `postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require`.
3. Create the API env file and paste it in as-is:

   ```bash
   cp apps/api/.env.example apps/api/.env
   # edit apps/api/.env → DATABASE_URL=<the string you copied>
   ```

   No need to change `postgresql://`; the app switches to the async driver itself.
4. Create the tables:

   ```bash
   cd apps/api && uv run alembic upgrade head
   ```

## 4. Run the API

```bash
cd apps/api
uv run fastapi dev app/main.py
```

- Swagger UI: http://localhost:8000/docs
- Liveness: http://localhost:8000/api/v1/health
- Database check: http://localhost:8000/api/v1/health/db

`fastapi dev` binds to `127.0.0.1`. To reach it from a physical phone, run it on all interfaces instead:

```bash
uv run fastapi dev app/main.py --host 0.0.0.0
```

## 5. Run the mobile app

```bash
cd apps/mobile
cp .env.example .env
# set EXPO_PUBLIC_API_URL:
#   iOS simulator / web:  http://localhost:8000/api/v1
#   Android emulator:     http://10.0.2.2:8000/api/v1
#   Physical device:      http://<your computer's LAN IP>:8000/api/v1
pnpm start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS), or press `a` / `i` / `w` for Android, iOS, or web. You should see the **Habits** tab; tap **+ New** to create one.

## Everyday commands

In `apps/api`:

| | |
|---|---|
| `uv run fastapi dev app/main.py` | API with auto-reload |
| `uv run alembic upgrade head` | Apply migrations |
| `uv run alembic revision --autogenerate -m "msg"` | Create a migration (read it before applying) |
| `uv run ruff check .` / `uv run pytest` | Lint / tests |
| `uv add <pkg>` | Add a Python dependency |

In `apps/mobile`:

| | |
|---|---|
| `pnpm start` | Expo dev server (`pnpm start -c` to clear the cache) |
| `pnpm typecheck` / `pnpm lint` | tsc / ESLint |
| `npx expo install <pkg>` | Add a dependency (picks SDK-compatible versions) |

## Project layout

```
habit-tracker/
  AGENTS.md                 conventions index for AI agents (CLAUDE.md points here)
  docs/
    getting-started.md      this file
    agents/                 per-topic conventions (backend, db, mobile, styling, config, style)
  apps/
    api/                    FastAPI + SQLAlchemy + Alembic (Python, uv; own pyproject.toml + uv.lock)
      app/modules/<module>/ routes.py · service.py · repository.py · schemas.py · models.py
      alembic/versions/
    mobile/                 Expo + Expo Router + NativeWind (pnpm; own package.json + pnpm-lock.yaml)
      src/app/              routes (screens)
      src/components/ hooks/ services/ lib/ config/ constants/
```

## Troubleshooting

- **Mobile shows "Can't reach the server".** `EXPO_PUBLIC_API_URL` points at `localhost` from a phone or Android emulator. Use the LAN IP or `10.0.2.2`, run the API with `--host 0.0.0.0`, and restart Metro after editing `.env`.
- **Styles don't apply.** Restart Metro with `-c`. Check that the file is under `src/` (the Tailwind `content` glob) and the class name is a full literal string.
- **The first request is slow, or an occasional connection error after idling.** Neon suspended the compute; it wakes on the next query.
- **Alembic sees no changes.** Import the new model in `app/infrastructure/models.py`.
- **API won't start: `DATABASE_URL` field required.** `apps/api/.env` is missing or you're not running from `apps/api`. `cd apps/api` first.
