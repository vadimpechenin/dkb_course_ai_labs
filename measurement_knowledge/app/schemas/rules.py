"""Схемы базы знаний: правила, условия и рекомендации правил."""
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, ConfigDict


class RuleConditionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    rule_id: str
    field_name: str
    operator: str
    value: Any
    condition_group: int
    description: str | None = None


class RuleRecommendationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    rule_id: str
    device_id: str
    recommendation_rank: int
    recommendation_type: str
    confidence_score: Decimal | None = None
    explanation: str | None = None
    is_active: bool


class KnowledgeRuleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    name: str
    description: str | None = None
    priority: int
    match_mode: str
    rule_type: str | None = None
    is_active: bool
    source_id: str | None = None


class KnowledgeRuleDetailOut(KnowledgeRuleOut):
    conditions: list[RuleConditionOut] = []
    recommendations: list[RuleRecommendationOut] = []
