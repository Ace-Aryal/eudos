# Database and migrations

Read this when changing a model, writing a migration, or dealing with sessions or Neon.

## Connection

- `DATABASE_URL` is the Neon connection string pasted as-is (`postgresql://...?sslmode=require`). `app/settings.py` rewrites the scheme to `postgresql+psycopg://` (async psycopg 3), which understands every libpq parameter Neon adds (`sslmode`, `channel_binding`).
- Use Neon's **pooled** URL (host contains `-pooler`) for the running API, and the direct URL if a long migration ever misbehaves through the pooler.
- `pool_pre_ping=True` is on because Neon suspends idle computes; the first request after a suspend may take a second.
- Use a Neon **branch** for development, not the production branch.

## Models

```python
class Habit(TimestampMixin, table=True):
    __tablename__ = "habits"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str = Field(max_length=120)
    description: str | None = Field(default=None, sa_type=Text)
```

- Models are SQLModel classes with `table=True`, one per table. Table names are plural snake_case.
- Table models are for the database only. Request/response shapes stay in `schemas.py` as `CamelModel`s (camelCase on the wire); don't return a table model from a route. Note that `table=True` models skip validation on `__init__`, so validate in the input schema.
- `str` becomes `VARCHAR`; give it `max_length`. Use `sa_type=Text` for long text, and `sa_type` / `sa_column_kwargs` for anything else SQLModel can't express. Never share an `sa_column=Column(...)` object in a mixin (a Column can belong to only one table).
- UUID primary keys (`default_factory=uuid.uuid4`). Add `TimestampMixin` for `created_at` / `updated_at`.
- Timestamps are `DateTime(timezone=True)`, stored in UTC.
- Foreign keys get an explicit `ondelete=` and an index.
- Constraint names come from the naming convention set on `SQLModel.metadata` in `app/infrastructure/database.py`; don't name them by hand.
- After adding a model file, import it in `app/infrastructure/models.py`, or Alembic won't see it.

## Migrations (Alembic)

```bash
cd apps/api
uv run alembic revision --autogenerate -m "add habit logs"   # generate
uv run alembic upgrade head                                   # apply
uv run alembic downgrade -1                                   # undo the last one
uv run alembic current                                        # what the DB is on
```

- Generated files import `sqlmodel` (autogenerate writes `sqlmodel.sql.sqltypes.AutoString` for `str` columns); the template already includes it.
- **Always read the generated file before applying it.** Autogenerate misses renames (it emits drop + add, losing data), server defaults, and enum changes.
- One migration per logical change. Never edit a migration that has been applied to a shared database; write a new one.
- Every migration has a working `downgrade()`.
- Data migrations (backfills) go in their own revision, using `op.execute(...)`.
- Agents: generate and show the migration, but don't run `upgrade`/`downgrade` against a database the user didn't name.

## Sessions and transactions

- `DbSession` (from `app/dependencies/database.py`) gives each request one SQLModel `AsyncSession` (`sqlmodel.ext.asyncio.session`, which adds `exec()`). It **commits when the route returns** and rolls back if anything raises. So a request is a transaction by default.
- Repositories receive the session in their constructor and `flush()`; they never `commit()`.
- Need a savepoint inside a request (try something, keep going if it fails)? Use `async with db.begin_nested():`.
- Background scripts open their own session: `async with SessionFactory() as db, db.begin(): ...`.
