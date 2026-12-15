# Coding practices

Read this when you need the house style for either app.

## Control flow: early returns

Guard clauses first, each returning or raising. The main path stays unindented at the end.

```python
async def update_habit(db, habit_id, data):
    habit = await _get_or_404(db, habit_id)
    changes = data.model_dump(exclude_unset=True)
    if not changes:
        return HabitOut.model_validate(habit)

    return HabitOut.model_validate(await repository.update(db, habit, changes))
```

```tsx
if (isPending) return <Loading />;
if (error) return <ErrorState message={getApiError(error).message} onRetry={refetch} />;
return <FlatList ... />;
```

- No `else` after `return`/`raise`/`throw`.
- Replace `if/elif` chains on one value with a dict/object lookup or `match`/`switch`.
- Keep nesting to two levels; extract a helper before going deeper.

## Typing

- **Python style:** services and repositories are classes with injected collaborators (see [backend-layers.md](backend-layers.md#classes-and-dependency-injection)); small stateless helpers in `utils.py` stay plain functions.
- **Python:** annotate every function signature, including return types. Use `X | None`, `list[X]`, and `Annotated` dependencies. No bare `dict` for structured data: use a Pydantic schema.
- **TypeScript:** `strict` is on. No `any`, no `as` casts to silence errors, no `!` non-null assertions. Derive form types from Zod (`z.infer`). Model API shapes in `<domain>.types.ts`.

## Formatting

| | API | Mobile |
|---|---|---|
| Tool | `ruff format` + `ruff check` | Prettier + `expo lint` |
| Line width | 100 | 100 |
| Quotes | Double | Double |
| Indent | 4 spaces | 2 spaces |

## Naming

| What | API (Python) | Mobile (TS) |
|---|---|---|
| Files | `snake_case.py`; layer files are `routes.py`, `dependencies.py`, `service.py`, `repository.py`, `schemas.py`, `models.py` | Components `PascalCase.tsx`; others `kebab-case` with a layer suffix (`habit.service.ts`, `use-habit.ts`) |
| Modules / domains | singular snake_case (`habit`, `habit_log`) | singular kebab-case (`habit`, `habit-log`) |
| Functions / methods | snake_case verbs; methods don't repeat the class noun (`HabitService.create`, `PurchaseService.add_item`); route functions `create_habit` | `camelCase`; hooks `useX`; static service methods (`HabitService.getById`) |
| Classes / types | `PascalCase`; `XService`, `XRepository`; schemas `CreateXInput`, `UpdateXInput`, `XOut`; DI aliases `XServiceDep` | `PascalCase`; services `XService` |
| Constants | `SCREAMING_SNAKE_CASE` | `SCREAMING_SNAKE_CASE` (`HABIT_API_ENDPOINTS`) |
| Error codes | `SCREAMING_SNAKE`, specific: `HABIT_NOT_FOUND` | read from `getApiError(e).code` |
| JSON fields | camelCase on the wire (via `CamelModel`), snake_case in Python | camelCase |

## Comments and logs

- Docstrings/JSDoc on public functions whose behavior isn't obvious from the name. Comment **why**, not what.
- API logging uses `logging.getLogger("app.<area>")` with a bracketed prefix in the message (`[habit-service]`). Never log secrets, tokens, or full request bodies.
- No `print` in API code; no stray `console.log` in committed mobile code.

## Tests

- API: `pytest` in `apps/api/tests/`, `fastapi.testclient.TestClient` for routes. Test behavior through the HTTP layer; assert on the envelope.
- Keep tests that need a database separate from ones that don't, so `uv run pytest` runs without Neon.
