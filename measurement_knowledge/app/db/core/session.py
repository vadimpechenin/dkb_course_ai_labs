"""Фабрика SQLAlchemy engine/session.

Engine создаётся лениво: импорт FastAPI-приложения и /health не должны требовать
доступного PostgreSQL. В тестах можно переопределить get_db без подключения к БД.
"""
from functools import lru_cache

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings


@lru_cache(maxsize=1)
def get_engine():
    return create_engine(settings.database_url, pool_pre_ping=True, future=True)


@lru_cache(maxsize=1)
def get_session_factory():
    return sessionmaker(
        bind=get_engine(), autoflush=False, expire_on_commit=False, future=True
    )


def create_tables() -> None:
    """Создать таблицы (для разработки; в production предпочтительны миграции)."""
    import app.db.models  # noqa: F401
    from app.db.core.base import Base

    Base.metadata.create_all(get_engine())
