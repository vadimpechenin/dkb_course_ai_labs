"""Схемы лабораторных заданий."""
from pydantic import BaseModel, ConfigDict, Field


class LabTaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    name: str
    description: str | None = None
    difficulty: str | None = None
    part_id: str
    is_active: bool


class LabTaskCreate(BaseModel):
    code: str = Field(min_length=1, max_length=50)
    name: str = Field(min_length=1, max_length=200)
    description: str | None = None
    difficulty: str | None = Field(default=None, max_length=30)
    part_id: str
    is_active: bool = True


class LabTaskUpdate(BaseModel):
    code: str | None = Field(default=None, min_length=1, max_length=50)
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    difficulty: str | None = Field(default=None, max_length=30)
    part_id: str | None = None
    is_active: bool | None = None
