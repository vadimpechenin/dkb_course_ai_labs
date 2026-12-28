"""Настройки приложения. Значения читаются из backend/.env."""
import os
from pathlib import Path

from dotenv import load_dotenv

# backend/ — относительно него лежит .env
BASE_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env")


class Settings:
    def __init__(self) -> None:
        self.database_url = os.getenv(
            "DATABASE_URL",
            "postgresql+psycopg2://postgres:postgres@localhost:5432/mk",
        )
        self.api_prefix = os.getenv("API_PREFIX", "/api")
        self.cors_origins = [
            origin.strip()
            for origin in os.getenv(
                "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
            ).split(",")
            if origin.strip()
        ]
        self.secret_key = os.getenv("SECRET_KEY", "dev-secret-change-me")
        self.access_token_ttl_minutes = int(os.getenv("ACCESS_TOKEN_TTL_MINUTES", "480"))


settings = Settings()
