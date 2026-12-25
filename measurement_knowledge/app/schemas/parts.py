"""Схемы деталей и их типов."""
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class PartTypeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    name: str
    description: str | None = None
    parent_id: str | None = None
    is_active: bool


class PartOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    part_type_id: str
    code: str
    name: str
    description: str | None = None
    material: str | None = None
    length_mm: Decimal | None = None
    width_mm: Decimal | None = None
    height_mm: Decimal | None = None
    mass_kg: Decimal | None = None
    geometry_description: str | None = None
    image_path: str | None = None
    is_active: bool
