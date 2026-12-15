from typing import Any


class HttpError(Exception):
    """Raise from services for any error a client should see.

    `code` is SCREAMING_SNAKE and specific (HABIT_NOT_FOUND, not NOT_FOUND).
    """

    def __init__(
        self, status: int, code: str, message: str, details: dict[str, Any] | None = None
    ) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.details = details or {}
