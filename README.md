# habit-tracker

Personal habit tracker mobile app.

| App | Path | Stack |
|---|---|---|
| Mobile | [`apps/mobile`](apps/mobile) | Expo + Expo Router, NativeWind, TanStack Query |
| API | [`apps/api`](apps/api) | FastAPI, SQLAlchemy, Alembic, Postgres (Neon) |

**Start here:** [docs/getting-started.md](docs/getting-started.md).
Conventions for contributors and AI agents: [AGENTS.md](AGENTS.md).

The two apps are independent (separate dependencies and commands, no monorepo tooling):

```bash
cd apps/api && uv sync && uv run fastapi dev app/main.py   # http://localhost:8000/docs
cd apps/mobile && pnpm install && pnpm start
```
