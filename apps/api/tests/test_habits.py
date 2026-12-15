"""Habit routes with the repository swapped for an in-memory fake (no database needed)."""

import uuid
from collections.abc import Iterator, Sequence
from datetime import UTC, datetime
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.modules.habit.dependencies import get_habit_repository
from app.modules.habit.models import Habit


class FakeHabitRepository:
    def __init__(self) -> None:
        self.habits: dict[uuid.UUID, Habit] = {}

    async def list_page(self, *, offset: int, limit: int) -> tuple[Sequence[Habit], int]:
        rows = list(self.habits.values())
        return rows[offset : offset + limit], len(rows)

    async def get_by_id(self, habit_id: uuid.UUID) -> Habit | None:
        return self.habits.get(habit_id)

    async def create(self, data: dict[str, Any]) -> Habit:
        now = datetime.now(UTC)
        habit = Habit(id=uuid.uuid4(), created_at=now, updated_at=now, **data)
        self.habits[habit.id] = habit
        return habit

    async def update(self, habit: Habit, data: dict[str, Any]) -> Habit:
        for key, value in data.items():
            setattr(habit, key, value)
        return habit

    async def delete(self, habit: Habit) -> None:
        self.habits.pop(habit.id)


@pytest.fixture
def client() -> Iterator[TestClient]:
    repository = FakeHabitRepository()
    app.dependency_overrides[get_habit_repository] = lambda: repository
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_create_then_list_habits(client: TestClient) -> None:
    created = client.post("/api/v1/habits", json={"name": "Drink water"})
    listed = client.get("/api/v1/habits")

    assert created.status_code == 201
    assert created.json()["data"]["name"] == "Drink water"
    assert "createdAt" in created.json()["data"]
    assert listed.json()["data"]["pagination"] == {
        "page": 1,
        "limit": 20,
        "total": 1,
        "totalPages": 1,
    }


def test_update_habit(client: TestClient) -> None:
    habit_id = client.post("/api/v1/habits", json={"name": "Read"}).json()["data"]["id"]

    response = client.patch(f"/api/v1/habits/{habit_id}", json={"description": "20 pages"})

    assert response.status_code == 200
    assert response.json()["data"]["description"] == "20 pages"


def test_missing_habit_returns_specific_error_code(client: TestClient) -> None:
    response = client.get(f"/api/v1/habits/{uuid.uuid4()}")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "HABIT_NOT_FOUND"


def test_create_rejects_empty_name(client: TestClient) -> None:
    response = client.post("/api/v1/habits", json={"name": ""})

    assert response.status_code == 422
    assert "name" in response.json()["error"]["fields"]
