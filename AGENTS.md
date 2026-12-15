# Agent guidelines

**Eud.OS** (from *eudaimonia*, Greek for "a flourishing life"): a personal operating system for your life. It is organised around life *systems* (goals, time, health, relationships, finance, with more possible later), and habits are the first feature. One git repo holding two **independent** apps. It is not a monorepo: no workspace, no root `package.json`, no shared packages. Each app has its own dependencies, lockfile and commands; run them from inside the app's folder.

| App | Path | Stack |
|---|---|---|
| Mobile | `apps/mobile` | Expo (SDK 58) + Expo Router, NativeWind 4 (Tailwind 3) + React Native Reusables, gesture-handler + Reanimated, TanStack Query, axios, Zod, react-hook-form |
| API | `apps/api` | FastAPI, SQLModel (on SQLAlchemy 2 async, psycopg 3), Alembic, Postgres on Neon, managed with `uv` |

The apps only talk over HTTP (`/api/v1/...`). The API's response envelope and camelCase field names are the contract; change both sides together.

## Agent instructions

- Never overengineer. Size every solution for a personal app with at most a few thousand users: no queues, caches, microservices, or abstractions "for later".
- No Docker. This is one API process plus a hosted database (Neon); run the API directly with `uv`. Don't add Dockerfiles, compose files, Redis, or worker services.
- Run the checks for the app you touched before calling a task done (commands below).
- Never edit generated folders: `apps/mobile/ios`, `apps/mobile/android`, `.expo`, `node_modules`, `.venv`.
- Never write secrets into the repo. `.env` files are gitignored; `.env.example` documents every variable.

## Read only what the task needs

Conventions live in `docs/agents/`. Don't read them all up front: open a file only when the task touches its topic.

| Read this | When the task involves |
|---|---|
| [docs/agents/backend-layers.md](docs/agents/backend-layers.md) | Any API change: routes, services, repositories, models, schemas, a new module, transactions, errors |
| [docs/agents/database-and-migrations.md](docs/agents/database-and-migrations.md) | SQLModel table models, Alembic migrations, Neon, the session lifecycle |
| [docs/agents/mobile-layers.md](docs/agents/mobile-layers.md) | Any mobile change: screens, components, hooks, services, the API client, navigation |
| [docs/agents/styling.md](docs/agents/styling.md) | Design system: theme tokens, dark mode, React Native Reusables components, icons, gestures and animation |
| [docs/agents/config-and-env.md](docs/agents/config-and-env.md) | Adding or reading an environment variable or setting, in either app |
| [docs/agents/coding-practices.md](docs/agents/coding-practices.md) | House style: early returns, naming, formatting, typing, comments, logging |
| [apps/mobile/AGENTS.md](apps/mobile/AGENTS.md) | Expo-specific rules: installing packages, native modules, EAS |

Human setup instructions: [docs/getting-started.md](docs/getting-started.md).

## Commands

**API** (run in `apps/api`, Python via `uv`):

| Task | Command |
|---|---|
| Install deps | `uv sync` |
| Run (reload) | `uv run fastapi dev app/main.py` → http://localhost:8000/docs |
| Apply migrations | `uv run alembic upgrade head` |
| New migration | `uv run alembic revision --autogenerate -m "add x"` |
| Add a dependency | `uv add <pkg>` (dev: `uv add --dev <pkg>`) |
| Checks | `uv run ruff check . && uv run ruff format --check . && uv run pytest` |

**Mobile** (run in `apps/mobile`, pnpm):

| Task | Command |
|---|---|
| Install deps | `pnpm install` |
| Run | `pnpm start` (`pnpm start -c` clears the Metro cache) |
| Add a dependency | `npx expo install <pkg>` |
| Checks | `pnpm typecheck && pnpm lint` |

Don't add a root `package.json`, `pnpm-workspace.yaml`, or a monorepo tool (Turborepo, Nx) unless the user asks.

## Adding a feature end to end

1. API: model → migration → schemas → `XRepository` → `XService` → `dependencies.py` → routes → mount in `index_router.py` → test.
2. Mobile: endpoint constant → types + Zod validation → service → hook → component → route.

`habit` is the reference module on both sides. Copy its layout.
