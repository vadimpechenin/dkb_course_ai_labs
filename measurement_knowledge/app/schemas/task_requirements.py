"""Схемы требований к лабораторным заданиям."""
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.recommendations import ALLOWED_CONTEXT_FIELDS


def _validate_condition(value: dict[str, Any] | None) -> dict[str, Any] | None:
    if value is None:
        return value
    unknown = set(value) - ALLOWED_CONTEXT_FIELDS
    if unknown:
        raise ValueError(
            "Недопустимые признаки контекста: " + ", ".join(sorted(unknown))
        )
    return value


class TaskRequirementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    task_id: str
    part_parameter_id: str
    requirement_order: int
    required: bool
    additional_condition: dict[str, Any] | None = None
    # Сведения о параметре для отображения в интерфейсе
    parameter_name: str | None = None
    parameter_type_code: str | None = None


class TaskRequirementCreate(BaseModel):
    part_parameter_id: str
    requirement_order: int = Field(default=1, ge=1)
    required: bool = True
    additional_condition: dict[str, Any] | None = None

    @field_validator("additional_condition")
    @classmethod
    def validate_condition(cls, value: dict[str, Any] | None):
        return _validate_condition(value)


class TaskRequirementUpdate(BaseModel):
    part_parameter_id: str | None = None
    requirement_order: int | None = Field(default=None, ge=1)
    required: bool | None = None
    additional_condition: dict[str, Any] | None = None

    @field_validator("additional_condition")
    @classmethod
    def validate_condition(cls, value: dict[str, Any] | None):
        return _validate_condition(value)
