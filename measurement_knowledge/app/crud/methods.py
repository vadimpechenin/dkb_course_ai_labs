"""Запросы к таблице measurement_methods."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.measurement_method import MeasurementMethod


def get_methods(db: Session, *, active_only: bool = True) -> list[MeasurementMethod]:
    stmt = select(MeasurementMethod).order_by(MeasurementMethod.name)
    if active_only:
        stmt = stmt.where(MeasurementMethod.is_active.is_(True))
    return list(db.scalars(stmt))


def get_method(db: Session, method_id: str) -> MeasurementMethod | None:
    return db.get(MeasurementMethod, method_id)
