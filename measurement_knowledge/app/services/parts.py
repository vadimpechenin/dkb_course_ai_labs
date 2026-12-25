"""Сервис деталей: список деталей, типы, карточка и параметры детали."""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.crud import parameters as crud_parameters
from app.crud import parts as crud_parts_
from app.db.models.part import Part
from app.db.models.part_parameter import PartParameter
from app.db.models.part_type import PartType


def list_parts(
    db: Session, *, part_type_id: str | None = None, skip: int = 0, limit: int = 100
) -> list[Part]:
    return crud_parts_.get_parts(db, part_type_id=part_type_id, skip=skip, limit=limit)


def get_part(db: Session, part_id: str) -> Part:
    part = crud_parts_.get_part(db, part_id)
    if part is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=f"Деталь {part_id} не найдена"
        )
    return part


def list_part_types(db: Session) -> list[PartType]:
    return crud_parts_.get_part_types(db)


def list_part_parameters(db: Session, part_id: str) -> list[PartParameter]:
    get_part(db, part_id)
    return crud_parameters.get_part_parameters(db, part_id)
