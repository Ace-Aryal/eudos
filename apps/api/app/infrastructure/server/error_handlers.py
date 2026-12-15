"""Turns every error into `{ success: false, message, error: { code, ... } }`."""

import logging

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.utils.http_error import HttpError

logger = logging.getLogger("app.errors")


def _error(status_code: int, code: str, message: str, **details: object) -> JSONResponse:
    body = {"success": False, "message": message, "error": {"code": code, **details}}
    return JSONResponse(status_code=status_code, content=body)


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(HttpError)
    async def _http_error(_: Request, exc: HttpError) -> JSONResponse:
        return _error(exc.status, exc.code, exc.message, **exc.details)

    @app.exception_handler(RequestValidationError)
    async def _validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        fields: dict[str, list[str]] = {}
        for err in exc.errors():
            key = ".".join(str(part) for part in err["loc"][1:]) or "body"
            fields.setdefault(key, []).append(err["msg"])
        return _error(
            status.HTTP_422_UNPROCESSABLE_CONTENT,
            "VALIDATION_ERROR",
            "Invalid input",
            fields=fields,
        )

    @app.exception_handler(StarletteHTTPException)
    async def _starlette_error(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        code = "NOT_FOUND" if exc.status_code == 404 else "HTTP_ERROR"
        return _error(exc.status_code, code, str(exc.detail))

    @app.exception_handler(Exception)
    async def _unhandled(_: Request, exc: Exception) -> JSONResponse:
        logger.exception("[error-handler] unhandled error", exc_info=exc)
        return _error(500, "INTERNAL_SERVER_ERROR", "Something went wrong")
