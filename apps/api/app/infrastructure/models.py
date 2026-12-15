"""Imports every module's table models so `SQLModel.metadata` is complete for Alembic.

Add one line here whenever a module gets a `models.py`.
"""

from sqlmodel import SQLModel

from app.modules.habit.models import Habit

__all__ = ["Habit", "SQLModel"]
