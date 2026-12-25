from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.crud import data_sources as crud
from app.db.models.data_source import DataSource


def list_data_sources(db: Session) -> list[DataSource]:
    return crud.get_data_sources(db)


def get_data_source(db: Session, source_id: str) -> DataSource:
    source = crud.get_data_source(db, source_id)
    if source is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Источник {source_id} не найден",
        )
    return source
