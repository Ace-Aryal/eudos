import os

# Settings are read at import time. Tests that don't hit the database only need a syntactically
# valid URL; the engine never connects until a query runs.
os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost:5432/test")
