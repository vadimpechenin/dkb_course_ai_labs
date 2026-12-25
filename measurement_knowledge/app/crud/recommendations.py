"""Запросы к rule_recommendations вместе с прибором и правилом (для справочного GET /recommendations)."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.knowledge_rule import KnowledgeRule
from app.db.models.measuring_device import MeasuringDevice
from app.db.models.rule_recommendation import RuleRecommendation


def get_recommendations(
    db: Session,
    *,
    rule_id: str | None = None,
    active_only: bool = True,
    skip: int = 0,
    limit: int = 100,
) -> list[dict]:
    stmt = (
        select(
            RuleRecommendation,
            KnowledgeRule.code,
            KnowledgeRule.name,
            MeasuringDevice.code,
            MeasuringDevice.name,
        )
        .join(KnowledgeRule, KnowledgeRule.id == RuleRecommendation.rule_id)
        .join(MeasuringDevice, MeasuringDevice.id == RuleRecommendation.device_id)
        .order_by(
            KnowledgeRule.priority,
            RuleRecommendation.rule_id,
            RuleRecommendation.recommendation_rank,
        )
        .offset(skip)
        .limit(limit)
    )
    if active_only:
        stmt = stmt.where(
            RuleRecommendation.is_active.is_(True),
            KnowledgeRule.is_active.is_(True),
            MeasuringDevice.is_active.is_(True),
        )
    if rule_id:
        stmt = stmt.where(RuleRecommendation.rule_id == rule_id)

    return [
        {
            "id": rec.id,
            "rule_id": rec.rule_id,
            "rule_code": rule_code,
            "rule_name": rule_name,
            "device_id": rec.device_id,
            "device_code": device_code,
            "device_name": device_name,
            "recommendation_rank": rec.recommendation_rank,
            "recommendation_type": rec.recommendation_type,
            "confidence_score": rec.confidence_score,
            "explanation": rec.explanation,
            "is_active": rec.is_active,
        }
        for rec, rule_code, rule_name, device_code, device_name in db.execute(stmt).all()
    ]
