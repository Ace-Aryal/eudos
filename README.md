# Eud.OS

Eud.OS (from *eudaimonia*, "a flourishing life") is a personal operating system for your life: one app for the systems that run your life (goals, time, health, relationships, finance and more), starting with habits.

| App | Path | Stack |
|---|---|---|
| Mobile | [`apps/mobile`](apps/mobile) | Expo + Expo Router, NativeWind, TanStack Query |
| API | [`apps/api`](apps/api) | FastAPI, SQLModel, Alembic, Postgres (Neon) |

**Start here:** [docs/getting-started.md](docs/getting-started.md).
Conventions for contributors and AI agents: [AGENTS.md](AGENTS.md).

The two apps are independent (separate dependencies and commands, no monorepo tooling):

```bash
cd apps/api && uv sync && uv run fastapi dev app/main.py   # http://localhost:8000/docs
cd apps/mobile && pnpm install && pnpm start
```
