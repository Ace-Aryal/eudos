"""Imports every module's models so `Base.metadata` is complete for Alembic.

Add one line here whenever a module gets a `models.py`.
"""

from app.infrastructure.database import Base
from app.modules.habit.models import Habit

__all__ = ["Base", "Habit"]
