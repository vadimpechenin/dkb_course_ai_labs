"""Схемы пользователей учебного модуля."""
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

UserRole = Literal["ADMIN", "TEACHER", "STUDENT"]


class UserOut(BaseModel):
    """Пользователь без хеша пароля."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    username: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    full_name: str = Field(min_length=1, max_length=200)
    role: UserRole = "STUDENT"
    password: str = Field(min_length=6, max_length=128)
    is_active: bool = True


class UserUpdate(BaseModel):
    username: str | None = Field(default=None, min_length=3, max_length=100)
    full_name: str | None = Field(default=None, min_length=1, max_length=200)
    role: UserRole | None = None
    password: str | None = Field(default=None, min_length=6, max_length=128)
    is_active: bool | None = None
