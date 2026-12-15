"""Entry point: `fastapi dev app/main.py` (dev) or `fastapi run app/main.py` (prod)."""

from app.infrastructure.server.app import create_app

app = create_app()
