from app.settings import Settings


def test_cors_origins_accepts_comma_separated_string(monkeypatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:8081, http://localhost:19006")

    assert Settings().CORS_ORIGINS == ["http://localhost:8081", "http://localhost:19006"]


def test_database_url_switches_neon_url_to_async_driver(monkeypatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "postgresql://u:p@ep-x-pooler.neon.tech/db?sslmode=require")

    assert (
        Settings().DATABASE_URL
        == "postgresql+psycopg://u:p@ep-x-pooler.neon.tech/db?sslmode=require"
    )
