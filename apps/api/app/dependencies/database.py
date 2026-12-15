from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Depends
from sqlmodel.ext.asyncio.session import AsyncSession

from app.infrastructure.database import SessionFactory


async def get_db() -> AsyncIterator[AsyncSession]:
    """One session per request. Commits when the handler succeeds, rolls back when it raises."""
    async with SessionFactory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise


DbSession = Annotated[AsyncSession, Depends(get_db)]
