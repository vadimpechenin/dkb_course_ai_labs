"""Общие зависимости API."""
from collections.abc import Generator
from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.db.core.session import get_session_factory


def get_db() -> Generator[Session, None, None]:
    """Сессия на запрос; commit при успехе и rollback при исключении."""
    db = get_session_factory()()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


DbSession = Annotated[Session, Depends(get_db)]
