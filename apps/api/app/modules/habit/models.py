import uuid

from sqlalchemy import Text
from sqlmodel import Field

from app.infrastructure.database import TimestampMixin


class Habit(TimestampMixin, table=True):
    __tablename__ = "habits"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str = Field(max_length=120)
    description: str | None = Field(default=None, sa_type=Text)
