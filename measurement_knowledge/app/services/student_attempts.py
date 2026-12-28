"""Сервис попыток выполнения лабораторных заданий."""
from datetime import datetime, timezone
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.scoring import answer_score, requirement_shares
from app.crud import attempt_answers as crud_attempt_answers
from app.crud import parameters as crud_parameters
from app.crud import student_attempts as crud_attempts
from app.crud import task_requirements as crud_requirements
from app.db.core.support.UUIDClass import UUIDClass
from app.db.models.student_attempt import StudentAttempt
from app.db.models.user import User
from app.schemas.student_attempts import (
    StudentAttemptComplete,
    StudentAttemptCreate,
    StudentAttemptReview,
)
from app.services import lab_tasks as services_lab_tasks


def _details(db: Session, attempts: list[StudentAttempt]) -> list[dict]:
    details = crud_attempts.get_attempt_details(db, [item.id for item in attempts])
    return [
        {
            "id": attempt.id,
            "user_id": attempt.user_id,
            "task_id": attempt.task_id,
            "started_at": attempt.started_at,
            "completed_at": attempt.completed_at,
            "status": attempt.status,
            "score": attempt.score,
            "comments": attempt.comments,
            **details.get(attempt.id, {}),
        }
        for attempt in attempts
    ]


def create_attempt(
    db: Session, user: User, payload: StudentAttemptCreate
) -> dict:
    task = services_lab_tasks.get_lab_task(db, payload.task_id)
    if not task.is_active:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Лабораторное задание недоступно",
        )
    active_attempt = crud_attempts.get_active_attempt(db, user.id, task.id)
    if active_attempt is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "У вас уже есть незавершённая попытка по этому заданию: "
                f"{active_attempt.id}"
            ),
        )
    attempt = StudentAttempt(
        id=UUIDClass.geterateUUIDWithout_(),
        user_id=user.id,
        task_id=task.id,
        started_at=datetime.now(timezone.utc),
        status="IN_PROGRESS",
    )
    db.add(attempt)
    db.flush()
    return _details(db, [attempt])[0]


def list_attempts(
    db: Session,
    user: User,
    *,
    task_id: str | None = None,
    attempt_status: str | None = None,
    user_id: str | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[dict]:
    if user.role == "STUDENT":
        # Студент видит только собственные попытки
        user_id = user.id
    attempts = crud_attempts.get_attempts(
        db,
        user_id=user_id,
        task_id=task_id,
        status=attempt_status,
        skip=skip,
        limit=limit,
    )
    return _details(db, attempts)


def get_attempt_for_user(
    db: Session, user: User, attempt_id: str
) -> StudentAttempt:
    """Попытка с проверкой прав: студент — только своя, преподаватель — любая."""
    attempt = crud_attempts.get_attempt(db, attempt_id)
    if attempt is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Попытка {attempt_id} не найдена",
        )
    if user.role == "STUDENT" and attempt.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Нет доступа к попытке другого студента",
        )
    return attempt


def get_attempt(db: Session, user: User, attempt_id: str) -> dict:
    return _details(db, [get_attempt_for_user(db, user, attempt_id)])[0]


def get_own_attempt(
    db: Session, user: User, attempt_id: str
) -> StudentAttempt:
    """Незавершённая попытка текущего студента (для изменения ответов)."""
    attempt = get_attempt_for_user(db, user, attempt_id)
    if attempt.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Изменять попытку может только её владелец",
        )
    return attempt


def ensure_in_progress(attempt: StudentAttempt) -> None:
    if attempt.status != "IN_PROGRESS":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Попытка уже завершена, изменения недоступны",
        )


def complete_attempt(
    db: Session, user: User, attempt_id: str, payload: StudentAttemptComplete
) -> dict:
    attempt = get_own_attempt(db, user, attempt_id)
    ensure_in_progress(attempt)

    requirements = crud_requirements.get_requirements(db, attempt.task_id)
    answers = {
        answer.part_parameter_id: answer
        for answer in crud_attempt_answers.get_answers(db, attempt.id)
    }

    missing = [
        requirement
        for requirement in requirements
        if requirement.required
        and requirement.part_parameter_id not in answers
    ]
    if missing:
        names = ", ".join(
            _parameter_name(db, requirement.part_parameter_id)
            for requirement in missing
        )
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Не даны ответы на обязательные требования: {names}",
        )

    shares = requirement_shares(len(requirements))
    total = Decimal("0.00")
    for index, requirement in enumerate(requirements):
        answer = answers.get(requirement.part_parameter_id)
        if answer is None:
            continue
        answer.score = answer_score(shares[index], bool(answer.is_correct))
        if answer.is_correct:
            total += shares[index]

    attempt.score = total
    attempt.status = "COMPLETED"
    attempt.completed_at = datetime.now(timezone.utc)
    if payload.comments is not None:
        attempt.comments = payload.comments
    db.flush()
    return _details(db, [attempt])[0]


def review_attempt(
    db: Session, attempt_id: str, payload: StudentAttemptReview
) -> dict:
    """Проверка преподавателем: оценка и комментарий к завершённой попытке."""
    attempt = crud_attempts.get_attempt(db, attempt_id)
    if attempt is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Попытка {attempt_id} не найдена",
        )
    if attempt.status != "COMPLETED":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Оценить можно только завершённую попытку",
        )
    if payload.score is not None:
        attempt.score = payload.score
    if payload.comments is not None:
        attempt.comments = payload.comments
    db.flush()
    return _details(db, [attempt])[0]


def _parameter_name(db: Session, part_parameter_id: str) -> str:
    parameter = crud_parameters.get_part_parameter(db, part_parameter_id)
    return parameter.parameter_name if parameter else part_parameter_id
