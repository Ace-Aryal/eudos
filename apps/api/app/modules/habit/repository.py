"""All database access for habits. Knows nothing about HTTP."""

import uuid
from collections.abc import Sequence
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.habit.models import Habit


async def list_page(db: AsyncSession, *, offset: int, limit: int) -> tuple[Sequence[Habit], int]:
    rows = await db.scalars(
        select(Habit).order_by(Habit.created_at.desc()).offset(offset).limit(limit)
    )
    total = await db.scalar(select(func.count()).select_from(Habit))
    return rows.all(), total or 0


async def get_by_id(db: AsyncSession, habit_id: uuid.UUID) -> Habit | None:
    return await db.get(Habit, habit_id)


async def create(db: AsyncSession, data: dict[str, Any]) -> Habit:
    habit = Habit(**data)
    db.add(habit)
    await db.flush()
    await db.refresh(habit)
    return habit


async def update(db: AsyncSession, habit: Habit, data: dict[str, Any]) -> Habit:
    for key, value in data.items():
        setattr(habit, key, value)
    await db.flush()
    await db.refresh(habit)
    return habit


async def delete(db: AsyncSession, habit: Habit) -> None:
    await db.delete(habit)
    await db.flush()
