import uuid

from app.dependencies.pagination import PageParams
from app.modules.habit.models import Habit
from app.modules.habit.repository import HabitRepository
from app.modules.habit.schemas import CreateHabitInput, HabitOut, UpdateHabitInput
from app.utils.http_error import HttpError
from app.utils.response import Paginated


class HabitService:
    """Business rules for habits. Raises HttpError; never touches Request/Response."""

    def __init__(self, repository: HabitRepository) -> None:
        self.repository = repository

    async def list_page(self, page: PageParams) -> Paginated[HabitOut]:
        rows, total = await self.repository.list_page(offset=page.offset, limit=page.limit)
        items = [HabitOut.model_validate(row) for row in rows]
        return Paginated[HabitOut].build(items, page=page.page, limit=page.limit, total=total)

    async def get(self, habit_id: uuid.UUID) -> HabitOut:
        return HabitOut.model_validate(await self._get_or_404(habit_id))

    async def create(self, data: CreateHabitInput) -> HabitOut:
        habit = await self.repository.create(data.model_dump())
        return HabitOut.model_validate(habit)

    async def update(self, habit_id: uuid.UUID, data: UpdateHabitInput) -> HabitOut:
        habit = await self._get_or_404(habit_id)
        changes = data.model_dump(exclude_unset=True)
        if not changes:
            return HabitOut.model_validate(habit)

        return HabitOut.model_validate(await self.repository.update(habit, changes))

    async def delete(self, habit_id: uuid.UUID) -> None:
        habit = await self._get_or_404(habit_id)
        await self.repository.delete(habit)

    async def _get_or_404(self, habit_id: uuid.UUID) -> Habit:
        habit = await self.repository.get_by_id(habit_id)
        if habit is None:
            raise HttpError(404, "HABIT_NOT_FOUND", "Habit not found")
        return habit
