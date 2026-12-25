"""Сервис параметров контроля: типы параметров и единицы измерения."""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.crud import parameters as crud_parameters
from app.db.models.parameter_type import ParameterType
from app.db.models.part_parameter import PartParameter
from app.db.models.unit import Unit


def list_parameter_types(db: Session) -> list[ParameterType]:
    return crud_parameters.get_parameter_types(db)


def get_parameter_type(db: Session, parameter_type_id: str) -> ParameterType:
    parameter_type = crud_parameters.get_parameter_type(db, parameter_type_id)
    if parameter_type is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Тип параметра {parameter_type_id} не найден",
        )
    return parameter_type


def list_units(db: Session) -> list[Unit]:
    return crud_parameters.get_units(db)


def get_part_parameter(db: Session, part_parameter_id: str) -> PartParameter:
    parameter = crud_parameters.get_part_parameter(db, part_parameter_id)
    if parameter is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Параметр детали {part_parameter_id} не найден",
        )
    return parameter
