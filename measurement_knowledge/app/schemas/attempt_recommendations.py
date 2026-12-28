"""Схемы рекомендаций экспертной системы в рамках попытки."""
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AttemptRecommendationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    attempt_id: str
    part_parameter_id: str
    device_id: str
    rule_id: str | None = None
    recommendation_rank: int
    explanation: str | None = None
    created_at: datetime
    # Сведения для отображения в интерфейсе
    parameter_name: str | None = None
    device_code: str | None = None
    device_name: str | None = None
    rule_code: str | None = None


class AttemptRecommendationGenerate(BaseModel):
    # Если не задано — рекомендации запрашиваются для всех требований задания
    part_parameter_ids: list[str] | None = None
