"""Business rules for habits. Raises HttpError; never touches Request/Response."""

import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.habit import repository
from app.modules.habit.models import Habit
from app.modules.habit.schemas import CreateHabitInput, HabitOut, UpdateHabitInput
from app.utils.http_error import HttpError
from app.utils.pagination import PageParams
from app.utils.response import Paginated


async def list_habits(db: AsyncSession, page: PageParams) -> Paginated[HabitOut]:
    rows, total = await repository.list_page(db, offset=page.offset, limit=page.limit)
    items = [HabitOut.model_validate(row) for row in rows]
    return Paginated[HabitOut].build(items, page=page.page, limit=page.limit, total=total)


async def get_habit(db: AsyncSession, habit_id: uuid.UUID) -> HabitOut:
    return HabitOut.model_validate(await _get_or_404(db, habit_id))


async def create_habit(db: AsyncSession, data: CreateHabitInput) -> HabitOut:
    habit = await repository.create(db, data.model_dump())
    return HabitOut.model_validate(habit)


async def update_habit(db: AsyncSession, habit_id: uuid.UUID, data: UpdateHabitInput) -> HabitOut:
    habit = await _get_or_404(db, habit_id)
    changes = data.model_dump(exclude_unset=True)
    if not changes:
        return HabitOut.model_validate(habit)

    return HabitOut.model_validate(await repository.update(db, habit, changes))


async def delete_habit(db: AsyncSession, habit_id: uuid.UUID) -> None:
    habit = await _get_or_404(db, habit_id)
    await repository.delete(db, habit)


async def _get_or_404(db: AsyncSession, habit_id: uuid.UUID) -> Habit:
    habit = await repository.get_by_id(db, habit_id)
    if habit is None:
        raise HttpError(404, "HABIT_NOT_FOUND", "Habit not found")
    return habit
