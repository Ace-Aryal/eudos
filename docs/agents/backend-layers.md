# Backend layers

Read this when adding or changing an endpoint, module, schema, repository, dependency, or error.

Stack: FastAPI, Pydantic 2, SQLModel (SQLAlchemy 2 async underneath, psycopg 3), Alembic, Postgres (Neon).

## Request flow

```
index_router.py → routes.py → (Depends) dependencies.py → Service → Repository → AsyncSession
```

FastAPI has no Express-style middleware chain for per-route concerns. Cross-cutting things (DB session, pagination, current user, permissions) are **dependencies** (`Depends`), and they also build each module's classes.

| Layer | File | Responsibility | Must not |
|---|---|---|---|
| Routes | `modules/<m>/routes.py` | Path, method, status; receive validated input and the injected service; call one service method; return `ok(...)` | Contain business rules or queries |
| Dependencies | `modules/<m>/dependencies.py` | Build the module's repository and service per request; module-specific guards (e.g. "load X or 404", ownership checks) | Hold business logic beyond guards |
| Service | `modules/<m>/service.py` | `XService` class: business rules, orchestration, raising `HttpError`, mapping rows to output schemas | Know about `Request`/`Response` or build queries |
| Repository | `modules/<m>/repository.py` | `XRepository` class: every query | Raise `HttpError` or know about HTTP |
| Schemas | `modules/<m>/schemas.py` | Pydantic input/output models extending `CamelModel` | Hold logic |
| Models | `modules/<m>/models.py` | SQLModel tables (`table=True`) | Import from services or routes |

**Reference module: `app/modules/habit/`.** Copy its layout for a new module.

## Folder layout

```
apps/api/
  app/
    main.py                         entry point (app = create_app())
    settings.py                     the only reader of env vars
    dependencies/                   app-wide injectables, shared by every module
      database.py                   get_db → DbSession (one session per request, commit/rollback)
      pagination.py                 Pagination → PageParams(page, limit, offset)
                                    (auth goes here later: CurrentUser)
    infrastructure/
      database.py                   engine, SessionFactory, naming convention, TimestampMixin
      models.py                     imports every module's models (for Alembic)
      server/app.py                 create_app(): CORS, error handlers, routers, lifespan
      server/index_router.py        mounts every module router with its prefix
      server/error_handlers.py      HttpError / validation / 404 / 500 → error envelope
    utils/                          http_error (HttpError), response (ApiResponse, ok, Paginated), schema (CamelModel)
    modules/<module>/               snake_case, singular
      routes.py  dependencies.py  service.py  repository.py  schemas.py  models.py
      utils.py   optional, module-private helpers
  alembic/versions/                 migrations
  tests/
```

Where does a dependency go? Used by more than one module → `app/dependencies/`. Only meaningful for one module → that module's `dependencies.py`.

## Classes and dependency injection

Services and repositories are **classes with instance methods**. Their collaborators come in through the constructor, and FastAPI builds them per request:

```python
# modules/habit/repository.py
class HabitRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_id(self, habit_id: uuid.UUID) -> Habit | None:
        return await self.db.get(Habit, habit_id)


# modules/habit/service.py
class HabitService:
    def __init__(self, repository: HabitRepository) -> None:
        self.repository = repository

    async def delete(self, habit_id: uuid.UUID) -> None:
        habit = await self._get_or_404(habit_id)
        await self.repository.delete(habit)


# modules/habit/dependencies.py
def get_habit_repository(db: DbSession) -> HabitRepository:
    return HabitRepository(db)

def get_habit_service(
    repository: Annotated[HabitRepository, Depends(get_habit_repository)],
) -> HabitService:
    return HabitService(repository)

HabitServiceDep = Annotated[HabitService, Depends(get_habit_service)]
```

- Every injectable is exported as an `Annotated` alias named `<Thing>Dep` (or a plain noun for shared ones: `DbSession`, `Pagination`). Routes use the alias, never `Depends(...)` inline.
- A service that needs another module's data takes that module's **repository** (or service) in its constructor; wire it in `dependencies.py`. No importing another module's internals ad hoc.
- FastAPI caches a dependency within one request, so every repository in a request shares the same `DbSession`, and therefore the same transaction.
- Classes hold injected collaborators only, no per-request mutable state beyond that.
- Method names are snake_case verbs on the class: `HabitService.create`, `PurchaseService.add_item`. Don't repeat the class noun (`HabitService.create`, not `create_habit`). Avoid naming a method `list` (it shadows the builtin inside the class); use `list_page`/`list_all`.
- Private helpers start with `_` (`_get_or_404`).

## Routes

```python
router = APIRouter()

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_habit(habit_service: HabitServiceDep, body: CreateHabitInput) -> ApiResponse[HabitOut]:
    return ok(await habit_service.create(body), "Habit created")
```

- Route functions stay plain functions (FastAPI's model). Name the injected service `<x>_service`.
- Paths are plural nouns under `/api/v1`: `/habits`, `/habits/{habit_id}`. Use `""` (not `"/"`) for the collection so there's no trailing-slash redirect.
- The return annotation is the response model. Always return `ApiResponse[...]` via `ok(data, message)`.
- Create returns `201`. Delete returns `ApiResponse[None]` with a message.
- Lists take `page: Pagination` and return `Paginated[XOut]` (`{ items, pagination: { page, limit, total, totalPages } }`).

## Services

- **Errors:** `raise HttpError(status, "SCREAMING_SNAKE_CODE", "Human message", details?)`. Codes are specific (`HABIT_NOT_FOUND`, not `NOT_FOUND`). Never raise FastAPI's `HTTPException` or a bare `Exception` for something a client should see.
- Map `IntegrityError` for unique constraints to `HttpError(409, ...)` here, not in the repository.
- Return output schemas (`XOut.model_validate(row)`), never ORM objects.

## Repositories

- The only layer that builds queries. SQLModel style: `select(...)` from `sqlmodel`, `await self.db.exec(...)`, `self.db.get(...)`; `col(Model.field)` for `.desc()` / `.in_()`; `model.sqlmodel_update(data)` for partial updates. Drop to `sqlalchemy` (`func`, `Text`) only for what SQLModel doesn't wrap.
- Call `await self.db.flush()` (not `commit`) after writes so generated values exist. The request's session commits once at the end ([database-and-migrations.md](database-and-migrations.md#sessions-and-transactions)).

## New module checklist

1. `models.py`, then add the import to `app/infrastructure/models.py`.
2. Generate and review a migration ([database-and-migrations.md](database-and-migrations.md)).
3. `schemas.py`: `Create<X>Input`, `Update<X>Input`, `<X>Out`.
4. `repository.py` (`XRepository`), `service.py` (`XService`), `dependencies.py` (`get_x_repository`, `get_x_service`, `XServiceDep`), `routes.py`.
5. Mount the router in `index_router.py`: `index_router.include_router(x_router, prefix="/xs", tags=["xs"])`.
6. Tests in `tests/test_<module>.py`.

## Testing with dependency overrides

Swap any dependency without touching the code under test:

```python
app.dependency_overrides[get_habit_repository] = lambda: FakeHabitRepository()
```

`tests/test_habits.py` runs every habit route against an in-memory fake repository, with no database. Clear overrides after each test (use a fixture).

## Error envelope

Every error has the same shape, built in `infrastructure/server/error_handlers.py`:

```json
{ "success": false, "message": "Habit not found", "error": { "code": "HABIT_NOT_FOUND" } }
```

Validation errors are `422` with `error.code = "VALIDATION_ERROR"` and `error.fields = { "name": ["..."] }`. Unhandled exceptions are logged and returned as `500 INTERNAL_SERVER_ERROR` without internals.
