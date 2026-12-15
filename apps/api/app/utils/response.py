from pydantic import BaseModel

from app.utils.schema import CamelModel


class ApiResponse[T](BaseModel):
    """Success envelope for every endpoint: `{ success, message?, data }`."""

    success: bool = True
    message: str | None = None
    data: T | None = None


def ok[T](data: T | None = None, message: str | None = None) -> ApiResponse[T]:
    return ApiResponse[T](data=data, message=message)


class PaginationMeta(CamelModel):
    page: int
    limit: int
    total: int
    total_pages: int


class Paginated[T](CamelModel):
    items: list[T]
    pagination: PaginationMeta

    @classmethod
    def build(cls, items: list[T], *, page: int, limit: int, total: int) -> "Paginated[T]":
        total_pages = (total + limit - 1) // limit if limit else 0
        meta = PaginationMeta(page=page, limit=limit, total=total, total_pages=total_pages)
        return cls(items=items, pagination=meta)
