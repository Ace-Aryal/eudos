# Backend layers

Read this when adding or changing an endpoint, module, schema, repository, or error.

Stack: FastAPI, Pydantic 2, SQLAlchemy 2 async (psycopg 3), Alembic, Postgres (Neon).

## Request flow

```
index_router.py → modules/<m>/routes.py → service.py → repository.py → SQLAlchemy session
```

| Layer | File | Responsibility | Must not |
|---|---|---|---|
| Routes | `modules/<m>/routes.py` | Declare path, method, status; take validated input; call one service function; return `ok(...)` | Contain business rules or queries |
| Service | `modules/<m>/service.py` | Business rules, orchestration, raising `HttpError`, mapping DB rows to output schemas | Know about `Request`/`Response` |
| Repository | `modules/<m>/repository.py` | Every query (`select`, `insert`, `flush`) | Raise `HttpError` or know about HTTP |
| Schemas | `modules/<m>/schemas.py` | Pydantic input/output models, extending `CamelModel` | Hold logic |
| Models | `modules/<m>/models.py` | SQLAlchemy tables | Import from services or routes |

In the Express backend this mirrors, routes and controllers were separate files. FastAPI's route functions already parse and validate, so they play both roles here.

**Reference module: `app/modules/habit/`.** Copy its layout for a new module.

## Folder layout

```
apps/api/
  app/
    main.py                         entry point (app = create_app())
    settings.py                     the only reader of env vars
    infrastructure/
      database.py                   engine, Base, TimestampMixin, get_db / DbSession
      models.py                     imports every module's models (for Alembic)
      server/app.py                 create_app(): CORS, error handlers, routers, lifespan
      server/index_router.py        mounts every module router with its prefix
    middlewares/error_handler.py    HttpError / validation / 404 / 500 → error envelope
    utils/                          http_error, response (ApiResponse, Paginated), pagination, schema (CamelModel)
    modules/<module>/               snake_case name
      routes.py  service.py  repository.py  schemas.py  models.py
      utils.py   optional, module-private helpers
  alembic/versions/                 migrations
  tests/
```

## New module checklist

1. `models.py`, then add the import to `app/infrastructure/models.py`.
2. Generate and review a migration ([database-and-migrations.md](database-and-migrations.md)).
3. `schemas.py`: `Create<X>Input`, `Update<X>Input`, `<X>Out`.
4. `repository.py`, then `service.py`, then `routes.py`.
5. Mount the router in `index_router.py`: `index_router.include_router(x_router, prefix="/xs", tags=["xs"])`.
6. Add a test in `tests/`.

## Routes

```python
router = APIRouter()

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_habit(db: DbSession, body: CreateHabitInput) -> ApiResponse[HabitOut]:
    return ok(await service.create_habit(db, body), "Habit created")
```

- Paths are plural nouns, mounted under `/api/v1`: `/habits`, `/habits/{habit_id}`. Use `""` (not `"/"`) for the collection so there's no trailing-slash redirect.
- The return annotation is the response model. Always return `ApiResponse[...]` via `ok(data, message)`.
- Create returns `201`. Delete returns `ApiResponse[None]` with a message.
- Lists take `page: Pagination` and return `Paginated[XOut]` (`{ items, pagination: { page, limit, total, totalPages } }`).
- Dependencies are `Annotated` aliases (`DbSession`, `Pagination`). When auth is added it becomes a `CurrentUser` alias the same way.

## Services

```python
async def delete_habit(db: AsyncSession, habit_id: uuid.UUID) -> None:
    habit = await _get_or_404(db, habit_id)
    await repository.delete(db, habit)
```

- Plain module-level `async def` functions. The module is the namespace (`from app.modules.habit import service`). No classes for stateless layers.
- **Errors:** `raise HttpError(status, "SCREAMING_SNAKE_CODE", "Human message", details?)`. Codes are specific (`HABIT_NOT_FOUND`, not `NOT_FOUND`). Never raise FastAPI's `HTTPException` or a bare `Exception` for something a client should see.
- Map `IntegrityError` for unique constraints to `HttpError(409, ...)` here, not in the repository.
- Return output schemas (`XOut.model_validate(row)`), never ORM objects.
- Private helpers start with `_` (`_get_or_404`).

## Repositories

- The only layer that builds queries. Take `db: AsyncSession` as the first argument.
- Use SQLAlchemy 2 style: `select(...)`, `db.scalars(...)`, `db.scalar(...)`, `db.get(...)`.
- Call `await db.flush()` (not `commit`) after writes so generated values exist. The request's session commits once at the end ([database-and-migrations.md](database-and-migrations.md#sessions-and-transactions)).
- Select only what a list needs once tables get wide.

## Error envelope

Every error has the same shape, built in `middlewares/error_handler.py`:

```json
{ "success": false, "message": "Habit not found", "error": { "code": "HABIT_NOT_FOUND" } }
```

Validation errors are `422` with `error.code = "VALIDATION_ERROR"` and `error.fields = { "name": ["..."] }`. Unhandled exceptions are logged and returned as `500 INTERNAL_SERVER_ERROR` without internals.
