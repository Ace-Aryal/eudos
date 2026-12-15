import uuid
from collections.abc import Sequence
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.habit.models import Habit


class HabitRepository:
    """All database access for habits. Knows nothing about HTTP."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def list_page(self, *, offset: int, limit: int) -> tuple[Sequence[Habit], int]:
        rows = await self.db.scalars(
            select(Habit).order_by(Habit.created_at.desc()).offset(offset).limit(limit)
        )
        total = await self.db.scalar(select(func.count()).select_from(Habit))
        return rows.all(), total or 0

    async def get_by_id(self, habit_id: uuid.UUID) -> Habit | None:
        return await self.db.get(Habit, habit_id)

    async def create(self, data: dict[str, Any]) -> Habit:
        habit = Habit(**data)
        self.db.add(habit)
        await self.db.flush()
        await self.db.refresh(habit)
        return habit

    async def update(self, habit: Habit, data: dict[str, Any]) -> Habit:
        for key, value in data.items():
            setattr(habit, key, value)
        await self.db.flush()
        await self.db.refresh(habit)
        return habit

    async def delete(self, habit: Habit) -> None:
        await self.db.delete(habit)
        await self.db.flush()
