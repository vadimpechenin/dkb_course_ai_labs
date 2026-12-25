"""Запросы к таблицам parts и part_types.

CRUD-методы не вызывают commit(): транзакцией управляет зависимость get_db.
"""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.part import Part
from app.db.models.part_type import PartType


def get_parts(
    db: Session,
    *,
    part_type_id: str | None = None,
    active_only: bool = True,
    skip: int = 0,
    limit: int = 100,
) -> list[Part]:
    stmt = select(Part).order_by(Part.name)
    if active_only:
        stmt = stmt.where(Part.is_active.is_(True))
    if part_type_id:
        stmt = stmt.where(Part.part_type_id == part_type_id)
    return list(db.scalars(stmt.offset(skip).limit(limit)))


def get_part(db: Session, part_id: str) -> Part | None:
    return db.get(Part, part_id)


def get_part_types(db: Session, *, active_only: bool = True) -> list[PartType]:
    stmt = select(PartType).order_by(PartType.name)
    if active_only:
        stmt = stmt.where(PartType.is_active.is_(True))
    return list(db.scalars(stmt))


def get_part_type(db: Session, part_type_id: str) -> PartType | None:
    return db.get(PartType, part_type_id)
