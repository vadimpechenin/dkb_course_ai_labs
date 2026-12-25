"""Запросы к таблицам parameter_types, part_parameters и units."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.parameter_type import ParameterType
from app.db.models.part_parameter import PartParameter
from app.db.models.unit import Unit


def get_parameter_types(db: Session, *, active_only: bool = True) -> list[ParameterType]:
    stmt = select(ParameterType).order_by(ParameterType.name)
    if active_only:
        stmt = stmt.where(ParameterType.is_active.is_(True))
    return list(db.scalars(stmt))


def get_parameter_type(db: Session, parameter_type_id: str) -> ParameterType | None:
    return db.get(ParameterType, parameter_type_id)


def get_units(db: Session) -> list[Unit]:
    return list(db.scalars(select(Unit).order_by(Unit.name)))


def get_unit(db: Session, unit_id: str) -> Unit | None:
    return db.get(Unit, unit_id)


def get_part_parameters(db: Session, part_id: str) -> list[PartParameter]:
    stmt = (
        select(PartParameter)
        .where(PartParameter.part_id == part_id)
        .order_by(PartParameter.parameter_name)
    )
    return list(db.scalars(stmt))


def get_part_parameter(db: Session, part_parameter_id: str) -> PartParameter | None:
    return db.get(PartParameter, part_parameter_id)


def get_part_parameters_by_ids(db: Session, ids: list[str]) -> list[PartParameter]:
    if not ids:
        return []
    stmt = select(PartParameter).where(PartParameter.id.in_(ids))
    return list(db.scalars(stmt))
