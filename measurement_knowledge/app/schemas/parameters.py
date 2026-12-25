"""Схемы параметров контроля, их типов и единиц измерения."""
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class UnitOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    name: str
    symbol: str


class ParameterTypeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    name: str
    description: str | None = None
    unit_id: str
    parameter_group: str
    is_active: bool


class PartParameterOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    part_id: str
    parameter_type_id: str
    parameter_name: str
    nominal_value: Decimal | None = None
    tolerance_plus: Decimal | None = None
    tolerance_minus: Decimal | None = None
    tolerance_value: Decimal | None = None
    unit_id: str
    surface_type: str | None = None
    measurement_zone: str | None = None
    description: str | None = None
