"""Сервис рекомендаций экспертной системы в рамках попытки.

Алгоритм подбора не дублируется: для каждого требования задания вызывается
существующий сервис app.services.expert_system, а результат сохраняется в
attempt_recommendations.
"""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.crud import attempt_recommendations as crud_attempt_recommendations
from app.crud import task_requirements as crud_requirements
from app.db.core.support.UUIDClass import UUIDClass
from app.db.models.attempt_recommendation import AttemptRecommendation
from app.db.models.lab_task import LabTask
from app.db.models.student_attempt import StudentAttempt
from app.db.models.task_requirement import TaskRequirement
from app.db.models.user import User
from app.schemas.attempt_recommendations import AttemptRecommendationGenerate
from app.schemas.recommendations import ExpertRecommendRequest
from app.services import expert_system
from app.services import lab_tasks as services_lab_tasks
from app.services import student_attempts as services_attempts

MAX_RECOMMENDATIONS = 3


def list_recommendations(
    db: Session,
    user: User,
    attempt_id: str,
    *,
    part_parameter_id: str | None = None,
) -> list[dict]:
    services_attempts.get_attempt_for_user(db, user, attempt_id)
    return crud_attempt_recommendations.get_attempt_recommendations(
        db, attempt_id, part_parameter_id=part_parameter_id
    )


def ensure_recommendations_for_requirement(
    db: Session,
    attempt: StudentAttempt,
    task: LabTask,
    requirement: TaskRequirement,
) -> None:
    """Сохранить рекомендации требования, если для него их ещё нет."""
    existing = crud_attempt_recommendations.get_for_parameter(
        db, attempt.id, requirement.part_parameter_id
    )
    if existing:
        return
    payload = ExpertRecommendRequest(
        part_id=task.part_id,
        part_parameter_ids=[requirement.part_parameter_id],
        context=requirement.additional_condition or {},
        include_alternatives=True,
    )
    response = expert_system.recommend(db, payload)
    for item in response.items:
        for recommendation in item.recommendations[:MAX_RECOMMENDATIONS]:
            db.add(
                AttemptRecommendation(
                    id=UUIDClass.geterateUUIDWithout_(),
                    attempt_id=attempt.id,
                    part_parameter_id=requirement.part_parameter_id,
                    device_id=recommendation.device_id,
                    rule_id=recommendation.rule_id,
                    recommendation_rank=recommendation.recommendation_rank,
                    explanation=recommendation.explanation,
                )
            )
    db.flush()


def generate_recommendations(
    db: Session,
    user: User,
    attempt_id: str,
    payload: AttemptRecommendationGenerate,
) -> list[dict]:
    attempt = services_attempts.get_own_attempt(db, user, attempt_id)
    services_attempts.ensure_in_progress(attempt)
    task = services_lab_tasks.get_lab_task(db, attempt.task_id)
    requirements = crud_requirements.get_requirements(db, attempt.task_id)

    if payload.part_parameter_ids is not None:
        known = {requirement.part_parameter_id for requirement in requirements}
        unknown = [
            parameter_id
            for parameter_id in payload.part_parameter_ids
            if parameter_id not in known
        ]
        if unknown:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "Параметры не входят в требования задания: " + ", ".join(unknown)
                ),
            )
        requested = set(payload.part_parameter_ids)
        requirements = [
            requirement
            for requirement in requirements
            if requirement.part_parameter_id in requested
        ]

    for requirement in requirements:
        ensure_recommendations_for_requirement(db, attempt, task, requirement)

    return list_recommendations(db, user, attempt.id)
