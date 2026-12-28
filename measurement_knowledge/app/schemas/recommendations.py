"""Схемы рекомендаций и экспертного подбора."""
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator

# Признаки операции контроля, которые клиент может передать в context.
ALLOWED_CONTEXT_FIELDS = frozenset({
    "accessibility",
    "contact_allowed",
    "contact_required",
    "inspection_stage",
    "measurement_scope",
    "multiple_features",
    "rotation_available",
    "datum_feature",
    "device_error_check",
})


class RecommendationOut(BaseModel):
    """Строка rule_recommendations вместе с прибором и правилом."""

    id: str
    rule_id: str
    rule_code: str | None = None
    rule_name: str | None = None
    device_id: str
    device_code: str | None = None
    device_name: str | None = None
    recommendation_rank: int
    recommendation_type: str
    confidence_score: Decimal | None = None
    explanation: str | None = None
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class ExpertRecommendRequest(BaseModel):
    part_id: str
    # Если не задано — берутся все параметры детали
    part_parameter_ids: list[str] | None = None
    # Только параметры конкретной операции контроля. Факты из БД (материал,
    # размеры, допуски, тип параметра и т.п.) клиент переопределять не может.
    context: dict[str, Any] = Field(default_factory=dict)
    include_alternatives: bool = True

    @field_validator("context")
    @classmethod
    def validate_context(cls, value: dict[str, Any]) -> dict[str, Any]:
        unknown = set(value) - ALLOWED_CONTEXT_FIELDS
        if unknown:
            raise ValueError(
                "Недопустимые признаки контекста: " + ", ".join(sorted(unknown))
            )
        return value


class MatchedRuleOut(BaseModel):
    rule_id: str
    rule_code: str
    rule_name: str
    priority: int


class DeviceRecommendationOut(BaseModel):
    device_id: str
    device_code: str
    device_name: str
    manufacturer: str | None = None
    method_id: str | None = None
    rule_id: str | None = None
    rule_code: str | None = None
    recommendation_rank: int
    recommendation_type: str
    confidence_score: Decimal | None = None
    explanation: str | None = None
    checks: list[str] = Field(default_factory=list)


class ParameterRecommendationOut(BaseModel):
    part_parameter_id: str
    parameter_name: str
    parameter_type_id: str
    parameter_type_code: str | None = None
    nominal_value: Decimal | None = None
    tolerance_value: Decimal | None = None
    unit_code: str | None = None
    matched_rules: list[MatchedRuleOut] = Field(default_factory=list)
    recommendations: list[DeviceRecommendationOut] = Field(default_factory=list)


class ExpertRecommendResponse(BaseModel):
    part_id: str
    part_code: str
    part_name: str
    items: list[ParameterRecommendationOut] = Field(default_factory=list)
