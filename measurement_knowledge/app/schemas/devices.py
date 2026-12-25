"""Схемы средств измерения, их категорий и характеристик."""
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class DeviceCategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    name: str
    description: str | None = None
    parent_id: str | None = None
    is_active: bool


class DeviceCapabilityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    device_id: str
    parameter_type_id: str
    min_value: Decimal | None = None
    max_value: Decimal | None = None
    resolution: Decimal | None = None
    measurement_error: Decimal | None = None
    suitable_for_complex_surface: bool
    suitable_for_full_surface: bool
    requires_fixture: bool
    notes: str | None = None


class MeasuringDeviceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    category_id: str
    method_id: str
    code: str
    name: str
    manufacturer: str | None = None
    model: str | None = None
    description: str | None = None
    measurement_principle: str | None = None
    contact_type: str | None = None
    min_size_mm: Decimal | None = None
    max_size_mm: Decimal | None = None
    resolution_mm: Decimal | None = None
    measurement_error_mm: Decimal | None = None
    price_category: str | None = None
    description_image: str | None = None
    is_active: bool


class DeviceDetailOut(MeasuringDeviceOut):
    capabilities: list[DeviceCapabilityOut] = Field(default_factory=list)
