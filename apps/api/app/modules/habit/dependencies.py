"""How the habit module's classes are built per request: session → repository → service."""

from typing import Annotated

from fastapi import Depends

from app.dependencies.database import DbSession
from app.modules.habit.repository import HabitRepository
from app.modules.habit.service import HabitService


def get_habit_repository(db: DbSession) -> HabitRepository:
    return HabitRepository(db)


def get_habit_service(
    repository: Annotated[HabitRepository, Depends(get_habit_repository)],
) -> HabitService:
    return HabitService(repository)


HabitServiceDep = Annotated[HabitService, Depends(get_habit_service)]
