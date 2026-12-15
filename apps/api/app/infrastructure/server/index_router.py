"""Mounts every module's router. The only place URL prefixes are decided."""

from fastapi import APIRouter

from app.modules.habit.routes import router as habit_router
from app.modules.health.routes import router as health_router

index_router = APIRouter()
index_router.include_router(health_router, prefix="/health", tags=["health"])
index_router.include_router(habit_router, prefix="/habits", tags=["habits"])
