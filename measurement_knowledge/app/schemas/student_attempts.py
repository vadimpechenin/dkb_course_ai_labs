"""Схемы попыток выполнения лабораторных заданий."""
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class StudentAttemptOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    task_id: str
    started_at: datetime
    completed_at: datetime | None = None
    status: str
    score: Decimal | None = None
    comments: str | None = None
    # Сведения для отображения в интерфейсе
    username: str | None = None
    task_code: str | None = None
    task_name: str | None = None


class StudentAttemptCreate(BaseModel):
    task_id: str


class StudentAttemptComplete(BaseModel):
    comments: str | None = None


class StudentAttemptReview(BaseModel):
    """Оценка и комментарий преподавателя по завершённой попытке."""

    score: Decimal | None = Field(
        default=None, ge=0, le=100, max_digits=5, decimal_places=2
    )
    comments: str | None = None
