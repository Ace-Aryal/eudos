"""HTTP layer: take validated input, call one service method, wrap the result in ApiResponse."""

import uuid

from fastapi import APIRouter, status

from app.dependencies.pagination import Pagination
from app.modules.habit.dependencies import HabitServiceDep
from app.modules.habit.schemas import CreateHabitInput, HabitOut, UpdateHabitInput
from app.utils.response import ApiResponse, Paginated, ok

router = APIRouter()


@router.get("")
async def list_habits(
    habit_service: HabitServiceDep, page: Pagination
) -> ApiResponse[Paginated[HabitOut]]:
    return ok(await habit_service.list_page(page))


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_habit(
    habit_service: HabitServiceDep, body: CreateHabitInput
) -> ApiResponse[HabitOut]:
    return ok(await habit_service.create(body), "Habit created")


@router.get("/{habit_id}")
async def get_habit(habit_service: HabitServiceDep, habit_id: uuid.UUID) -> ApiResponse[HabitOut]:
    return ok(await habit_service.get(habit_id))


@router.patch("/{habit_id}")
async def update_habit(
    habit_service: HabitServiceDep, habit_id: uuid.UUID, body: UpdateHabitInput
) -> ApiResponse[HabitOut]:
    return ok(await habit_service.update(habit_id, body), "Habit updated")


@router.delete("/{habit_id}")
async def delete_habit(habit_service: HabitServiceDep, habit_id: uuid.UUID) -> ApiResponse[None]:
    await habit_service.delete(habit_id)
    return ok(message="Habit deleted")
