# Database and migrations

Read this when changing a model, writing a migration, or dealing with sessions or Neon.

## Connection

- `DATABASE_URL` is the Neon connection string pasted as-is (`postgresql://...?sslmode=require`). `app/settings.py` rewrites the scheme to `postgresql+psycopg://` (async psycopg 3), which understands every libpq parameter Neon adds (`sslmode`, `channel_binding`).
- Use Neon's **pooled** URL (host contains `-pooler`) for the running API, and the direct URL if a long migration ever misbehaves through the pooler.
- `pool_pre_ping=True` is on because Neon suspends idle computes; the first request after a suspend may take a second.
- Use a Neon **branch** for development, not the production branch.

## Models

```python
class Habit(TimestampMixin, Base):
    __tablename__ = "habits"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
```

- Typed `Mapped[...]` columns only (SQLAlchemy 2 style). Table names are plural snake_case.
- UUID primary keys (`default=uuid.uuid4`). Add `TimestampMixin` for `created_at` / `updated_at`.
- Timestamps are `DateTime(timezone=True)`, stored in UTC.
- Foreign keys get an explicit `ondelete=` and an index.
- Constraint names come from the naming convention on `Base.metadata`; don't name them by hand.
- After adding a model file, import it in `app/infrastructure/models.py`, or Alembic won't see it.

## Migrations (Alembic)

```bash
cd apps/api
uv run alembic revision --autogenerate -m "add habit logs"   # generate
uv run alembic upgrade head                                   # apply
uv run alembic downgrade -1                                   # undo the last one
uv run alembic current                                        # what the DB is on
```

- **Always read the generated file before applying it.** Autogenerate misses renames (it emits drop + add, losing data), server defaults, and enum changes.
- One migration per logical change. Never edit a migration that has been applied to a shared database; write a new one.
- Every migration has a working `downgrade()`.
- Data migrations (backfills) go in their own revision, using `op.execute(...)`.
- Agents: generate and show the migration, but don't run `upgrade`/`downgrade` against a database the user didn't name.

## Sessions and transactions

- `DbSession` (from `app/dependencies/database.py`) gives each request one `AsyncSession`. It **commits when the route returns** and rolls back if anything raises. So a request is a transaction by default.
- Repositories receive the session in their constructor and `flush()`; they never `commit()`.
- Need a savepoint inside a request (try something, keep going if it fails)? Use `async with db.begin_nested():`.
- Background scripts open their own session: `async with SessionFactory() as db, db.begin(): ...`.
