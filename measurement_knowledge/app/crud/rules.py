"""Запросы к таблицам базы знаний: knowledge_rules, rule_conditions, rule_recommendations."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.knowledge_rule import KnowledgeRule
from app.db.models.rule_condition import RuleCondition
from app.db.models.rule_recommendation import RuleRecommendation


def get_rules(db: Session, *, active_only: bool = True) -> list[KnowledgeRule]:
    stmt = select(KnowledgeRule).order_by(KnowledgeRule.priority, KnowledgeRule.code)
    if active_only:
        stmt = stmt.where(KnowledgeRule.is_active.is_(True))
    return list(db.scalars(stmt))


def get_rule(db: Session, rule_id: str) -> KnowledgeRule | None:
    return db.get(KnowledgeRule, rule_id)


def get_conditions(db: Session, rule_ids: list[str]) -> list[RuleCondition]:
    if not rule_ids:
        return []
    stmt = (
        select(RuleCondition)
        .where(RuleCondition.rule_id.in_(rule_ids))
        .order_by(RuleCondition.condition_group, RuleCondition.id)
    )
    return list(db.scalars(stmt))


def get_rule_recommendations(
    db: Session, rule_ids: list[str], *, active_only: bool = True
) -> list[RuleRecommendation]:
    if not rule_ids:
        return []
    stmt = (
        select(RuleRecommendation)
        .where(RuleRecommendation.rule_id.in_(rule_ids))
        .order_by(RuleRecommendation.recommendation_rank, RuleRecommendation.id)
    )
    if active_only:
        stmt = stmt.where(RuleRecommendation.is_active.is_(True))
    return list(db.scalars(stmt))
