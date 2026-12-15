from fastapi import APIRouter
from sqlalchemy import text

from app.infrastructure.database import DbSession
from app.utils.response import ApiResponse, ok

router = APIRouter()


@router.get("")
async def health() -> ApiResponse[dict[str, str]]:
    """Liveness: the process is up. Does not touch the database."""
    return ok({"status": "ok"})


@router.get("/db")
async def health_db(db: DbSession) -> ApiResponse[dict[str, str]]:
    """Readiness: the database answers."""
    await db.execute(text("SELECT 1"))
    return ok({"status": "ok", "database": "ok"})
