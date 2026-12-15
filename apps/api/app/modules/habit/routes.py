"""HTTP layer: parse input, call one service function, wrap the result in ApiResponse."""

import uuid

from fastapi import APIRouter, status

from app.infrastructure.database import DbSession
from app.modules.habit import service
from app.modules.habit.schemas import CreateHabitInput, HabitOut, UpdateHabitInput
from app.utils.pagination import Pagination
from app.utils.response import ApiResponse, Paginated, ok

router = APIRouter()


@router.get("")
async def list_habits(db: DbSession, page: Pagination) -> ApiResponse[Paginated[HabitOut]]:
    return ok(await service.list_habits(db, page))


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_habit(db: DbSession, body: CreateHabitInput) -> ApiResponse[HabitOut]:
    return ok(await service.create_habit(db, body), "Habit created")


@router.get("/{habit_id}")
async def get_habit(db: DbSession, habit_id: uuid.UUID) -> ApiResponse[HabitOut]:
    return ok(await service.get_habit(db, habit_id))


@router.patch("/{habit_id}")
async def update_habit(
    db: DbSession, habit_id: uuid.UUID, body: UpdateHabitInput
) -> ApiResponse[HabitOut]:
    return ok(await service.update_habit(db, habit_id, body), "Habit updated")


@router.delete("/{habit_id}")
async def delete_habit(db: DbSession, habit_id: uuid.UUID) -> ApiResponse[None]:
    await service.delete_habit(db, habit_id)
    return ok(message="Habit deleted")
