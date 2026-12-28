"""Запросы к таблице attempt_recommendations."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.attempt_recommendation import AttemptRecommendation
from app.db.models.knowledge_rule import KnowledgeRule
from app.db.models.measuring_device import MeasuringDevice
from app.db.models.part_parameter import PartParameter


def get_attempt_recommendations(
    db: Session,
    attempt_id: str,
    *,
    part_parameter_id: str | None = None,
) -> list[dict]:
    """Рекомендации попытки с кодами приборов, правил и названиями параметров."""
    stmt = (
        select(
            AttemptRecommendation,
            PartParameter.parameter_name,
            MeasuringDevice.code,
            MeasuringDevice.name,
            KnowledgeRule.code,
        )
        .join(PartParameter, PartParameter.id == AttemptRecommendation.part_parameter_id)
        .join(MeasuringDevice, MeasuringDevice.id == AttemptRecommendation.device_id)
        .outerjoin(KnowledgeRule, KnowledgeRule.id == AttemptRecommendation.rule_id)
        .where(AttemptRecommendation.attempt_id == attempt_id)
        .order_by(
            PartParameter.parameter_name,
            AttemptRecommendation.recommendation_rank,
        )
    )
    if part_parameter_id:
        stmt = stmt.where(
            AttemptRecommendation.part_parameter_id == part_parameter_id
        )
    return [
        {
            "id": recommendation.id,
            "attempt_id": recommendation.attempt_id,
            "part_parameter_id": recommendation.part_parameter_id,
            "device_id": recommendation.device_id,
            "rule_id": recommendation.rule_id,
            "recommendation_rank": recommendation.recommendation_rank,
            "explanation": recommendation.explanation,
            "created_at": recommendation.created_at,
            "parameter_name": parameter_name,
            "device_code": device_code,
            "device_name": device_name,
            "rule_code": rule_code,
        }
        for recommendation, parameter_name, device_code, device_name, rule_code in db.execute(stmt).all()
    ]


def get_for_parameter(
    db: Session, attempt_id: str, part_parameter_id: str
) -> list[AttemptRecommendation]:
    stmt = (
        select(AttemptRecommendation)
        .where(
            AttemptRecommendation.attempt_id == attempt_id,
            AttemptRecommendation.part_parameter_id == part_parameter_id,
        )
        .order_by(AttemptRecommendation.recommendation_rank)
    )
    return list(db.scalars(stmt))


def get_device_ids_for_parameter(
    db: Session, attempt_id: str, part_parameter_id: str
) -> set[str]:
    """Приборы, рекомендованные экспертной системой для параметра в этой попытке."""
    stmt = select(AttemptRecommendation.device_id).where(
        AttemptRecommendation.attempt_id == attempt_id,
        AttemptRecommendation.part_parameter_id == part_parameter_id,
    )
    return set(db.scalars(stmt))
