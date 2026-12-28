"""Схемы ответов студентов на требования лабораторного задания."""
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class AttemptAnswerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    attempt_id: str
    part_parameter_id: str
    selected_device_id: str
    answer_comment: str | None = None
    is_correct: bool | None = None
    score: Decimal | None = None
    # Сведения для отображения в интерфейсе
    parameter_name: str | None = None
    parameter_type_code: str | None = None
    device_code: str | None = None
    device_name: str | None = None


class AttemptAnswerCreate(BaseModel):
    part_parameter_id: str
    selected_device_id: str
    answer_comment: str | None = None


class AttemptAnswerUpdate(BaseModel):
    selected_device_id: str | None = None
    answer_comment: str | None = None
