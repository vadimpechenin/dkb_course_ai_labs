"""Сервис базы знаний: правила с условиями и рекомендациями."""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.crud import recommendations as crud_recommendations
from app.crud import rules as crud_rules
from app.db.models.knowledge_rule import KnowledgeRule


def _serialize(db: Session, rule: KnowledgeRule) -> dict:
    conditions = crud_rules.get_conditions(db, [rule.id])
    recommendations = crud_rules.get_rule_recommendations(db, [rule.id])
    return {
        "id": rule.id,
        "code": rule.code,
        "name": rule.name,
        "description": rule.description,
        "priority": rule.priority,
        "match_mode": rule.match_mode,
        "rule_type": rule.rule_type,
        "is_active": rule.is_active,
        "source_id": rule.source_id,
        "conditions": [
            {
                "id": condition.id,
                "rule_id": condition.rule_id,
                "field_name": condition.field_name,
                "operator": condition.operator,
                "value": condition.value,
                "condition_group": condition.condition_group,
                "description": condition.description,
            }
            for condition in conditions
        ],
        "recommendations": [
            {
                "id": recommendation.id,
                "rule_id": recommendation.rule_id,
                "device_id": recommendation.device_id,
                "recommendation_rank": recommendation.recommendation_rank,
                "recommendation_type": recommendation.recommendation_type,
                "confidence_score": recommendation.confidence_score,
                "explanation": recommendation.explanation,
                "is_active": recommendation.is_active,
            }
            for recommendation in recommendations
        ],
    }


def list_rules(db: Session) -> list[dict]:
    return [_serialize(db, rule) for rule in crud_rules.get_rules(db)]


def get_rule_detail(db: Session, rule_id: str) -> dict:
    rule = crud_rules.get_rule(db, rule_id)
    if rule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=f"Правило {rule_id} не найдено"
        )
    return _serialize(db, rule)


def list_recommendations(
    db: Session, *, rule_id: str | None = None, skip: int = 0, limit: int = 100
) -> list[dict]:
    return crud_recommendations.get_recommendations(
        db, rule_id=rule_id, skip=skip, limit=limit
    )
