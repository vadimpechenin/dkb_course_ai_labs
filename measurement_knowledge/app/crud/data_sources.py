"""Чтение библиографических источников базы знаний."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.data_source import DataSource


def get_data_sources(db: Session) -> list[DataSource]:
    return list(db.scalars(select(DataSource).order_by(DataSource.title)))


def get_data_source(db: Session, source_id: str) -> DataSource | None:
    return db.get(DataSource, source_id)
