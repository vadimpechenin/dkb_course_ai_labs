"""Схемы методов измерения."""
from pydantic import BaseModel, ConfigDict


class MeasurementMethodOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    name: str
    description: str | None = None
    contact_type: str | None = None
    is_active: bool
