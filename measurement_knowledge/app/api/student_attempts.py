"""Попытки выполнения лабораторных заданий, их рекомендации и ответы."""
from fastapi import APIRouter, Query, status

from app.api.deps import CurrentUser, DbSession, StaffUser, StudentUser
from app.schemas.attempt_answers import AttemptAnswerCreate, AttemptAnswerOut
from app.schemas.attempt_recommendations import (
    AttemptRecommendationGenerate,
    AttemptRecommendationOut,
)
from app.schemas.student_attempts import (
    StudentAttemptComplete,
    StudentAttemptCreate,
    StudentAttemptOut,
    StudentAttemptReview,
)
from app.services import attempt_answers as services_answers
from app.services import attempt_recommendations as services_recommendations
from app.services import student_attempts as services_attempts

router = APIRouter(prefix="/student-attempts", tags=["student-attempts"])


@router.post("", response_model=StudentAttemptOut, status_code=status.HTTP_201_CREATED)
def create_attempt(payload: StudentAttemptCreate, db: DbSession, user: StudentUser):
    return services_attempts.create_attempt(db, user, payload)


@router.get("", response_model=list[StudentAttemptOut])
def list_attempts(
    db: DbSession,
    user: CurrentUser,
    task_id: str | None = None,
    status_filter: str | None = Query(default=None, alias="status"),
    user_id: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
):
    return services_attempts.list_attempts(
        db,
        user,
        task_id=task_id,
        attempt_status=status_filter,
        user_id=user_id,
        skip=skip,
        limit=limit,
    )


@router.get("/{attempt_id}", response_model=StudentAttemptOut)
def get_attempt(attempt_id: str, db: DbSession, user: CurrentUser):
    return services_attempts.get_attempt(db, user, attempt_id)


@router.post("/{attempt_id}/complete", response_model=StudentAttemptOut)
def complete_attempt(
    attempt_id: str,
    payload: StudentAttemptComplete,
    db: DbSession,
    user: StudentUser,
):
    return services_attempts.complete_attempt(db, user, attempt_id, payload)


@router.put("/{attempt_id}/review", response_model=StudentAttemptOut)
def review_attempt(
    attempt_id: str,
    payload: StudentAttemptReview,
    db: DbSession,
    _: StaffUser,
):
    return services_attempts.review_attempt(db, attempt_id, payload)


@router.get(
    "/{attempt_id}/recommendations", response_model=list[AttemptRecommendationOut]
)
def list_recommendations(
    attempt_id: str,
    db: DbSession,
    user: CurrentUser,
    part_parameter_id: str | None = None,
):
    return services_recommendations.list_recommendations(
        db, user, attempt_id, part_parameter_id=part_parameter_id
    )


@router.post(
    "/{attempt_id}/recommendations",
    response_model=list[AttemptRecommendationOut],
)
def generate_recommendations(
    attempt_id: str,
    db: DbSession,
    user: StudentUser,
    payload: AttemptRecommendationGenerate | None = None,
):
    return services_recommendations.generate_recommendations(
        db, user, attempt_id, payload or AttemptRecommendationGenerate()
    )


@router.get("/{attempt_id}/answers", response_model=list[AttemptAnswerOut])
def list_answers(attempt_id: str, db: DbSession, user: CurrentUser):
    return services_answers.list_answers(db, user, attempt_id)


@router.post(
    "/{attempt_id}/answers",
    response_model=AttemptAnswerOut,
    status_code=status.HTTP_201_CREATED,
)
def create_answer(
    attempt_id: str, payload: AttemptAnswerCreate, db: DbSession, user: StudentUser
):
    return services_answers.create_answer(db, user, attempt_id, payload)
