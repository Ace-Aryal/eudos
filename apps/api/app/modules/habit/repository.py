import uuid
from collections.abc import Sequence
from typing import Any

from sqlalchemy import func
from sqlmodel import col, select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.modules.habit.models import Habit


class HabitRepository:
    """All database access for habits. Knows nothing about HTTP."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def list_page(self, *, offset: int, limit: int) -> tuple[Sequence[Habit], int]:
        rows = await self.db.exec(
            select(Habit).order_by(col(Habit.created_at).desc()).offset(offset).limit(limit)
        )
        total = (await self.db.exec(select(func.count()).select_from(Habit))).one()
        return rows.all(), total

    async def get_by_id(self, habit_id: uuid.UUID) -> Habit | None:
        return await self.db.get(Habit, habit_id)

    async def create(self, data: dict[str, Any]) -> Habit:
        habit = Habit(**data)
        self.db.add(habit)
        await self.db.flush()
        await self.db.refresh(habit)
        return habit

    async def update(self, habit: Habit, data: dict[str, Any]) -> Habit:
        habit.sqlmodel_update(data)
        await self.db.flush()
        await self.db.refresh(habit)
        return habit

    async def delete(self, habit: Habit) -> None:
        await self.db.delete(habit)
        await self.db.flush()
