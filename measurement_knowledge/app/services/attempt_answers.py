"""Сервис ответов студентов на требования лабораторного задания.

Верность ответа определяет экспертная система: выбранный прибор должен входить
в сохранённые рекомендации попытки для этого параметра (любой ранг).
"""
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.scoring import answer_score, requirement_shares
from app.crud import attempt_answers as crud_answers
from app.crud import attempt_recommendations as crud_attempt_recommendations
from app.crud import devices as crud_devices
from app.crud import task_requirements as crud_requirements
from app.db.core.support.UUIDClass import UUIDClass
from app.db.models.attempt_answer import AttemptAnswer
from app.db.models.measuring_device import MeasuringDevice
from app.db.models.student_attempt import StudentAttempt
from app.db.models.task_requirement import TaskRequirement
from app.db.models.user import User
from app.schemas.attempt_answers import AttemptAnswerCreate, AttemptAnswerUpdate
from app.services import attempt_recommendations as services_recommendations
from app.services import lab_tasks as services_lab_tasks
from app.services import student_attempts as services_attempts


def list_answers(db: Session, user: User, attempt_id: str) -> list[dict]:
    services_attempts.get_attempt_for_user(db, user, attempt_id)
    return crud_answers.get_answer_details(db, attempt_id)


def get_answer(db: Session, user: User, answer_id: str) -> dict:
    answer = crud_answers.get_answer(db, answer_id)
    if answer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ответ {answer_id} не найден",
        )
    services_attempts.get_attempt_for_user(db, user, answer.attempt_id)
    return crud_answers.get_answer_detail(db, answer.id)


def _requirement_index(
    requirements: list[TaskRequirement], part_parameter_id: str
) -> int | None:
    for index, requirement in enumerate(requirements):
        if requirement.part_parameter_id == part_parameter_id:
            return index
    return None


def _get_device(db: Session, device_id: str) -> MeasuringDevice:
    device = crud_devices.get_device(db, device_id)
    if device is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Средство измерения {device_id} не найдено",
        )
    if not device.is_active:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Средство измерения недоступно",
        )
    return device


def _evaluate(
    db: Session,
    attempt: StudentAttempt,
    requirement: TaskRequirement,
    index: int,
    requirements: list[TaskRequirement],
    device_id: str,
) -> tuple[bool, Decimal]:
    """Верность выбора и балл: рекомендации требования считаются от экспертной системы."""
    task = services_lab_tasks.get_lab_task(db, attempt.task_id)
    services_recommendations.ensure_recommendations_for_requirement(
        db, attempt, task, requirement
    )
    recommended = crud_attempt_recommendations.get_device_ids_for_parameter(
        db, attempt.id, requirement.part_parameter_id
    )
    is_correct = device_id in recommended
    share = requirement_shares(len(requirements))[index]
    return is_correct, answer_score(share, is_correct)


def create_answer(
    db: Session, user: User, attempt_id: str, payload: AttemptAnswerCreate
) -> dict:
    attempt = services_attempts.get_own_attempt(db, user, attempt_id)
    services_attempts.ensure_in_progress(attempt)

    requirements = crud_requirements.get_requirements(db, attempt.task_id)
    index = _requirement_index(requirements, payload.part_parameter_id)
    if index is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Параметр не входит в требования лабораторного задания",
        )
    existing = crud_answers.get_answer_by_parameter(
        db, attempt.id, payload.part_parameter_id
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ответ на это требование уже сохранён",
        )
    _get_device(db, payload.selected_device_id)
    is_correct, score = _evaluate(
        db,
        attempt,
        requirements[index],
        index,
        requirements,
        payload.selected_device_id,
    )
    answer = AttemptAnswer(
        id=UUIDClass.geterateUUIDWithout_(),
        attempt_id=attempt.id,
        part_parameter_id=payload.part_parameter_id,
        selected_device_id=payload.selected_device_id,
        answer_comment=payload.answer_comment,
        is_correct=is_correct,
        score=score,
    )
    db.add(answer)
    db.flush()
    return crud_answers.get_answer_detail(db, answer.id)


def update_answer(
    db: Session, user: User, answer_id: str, payload: AttemptAnswerUpdate
) -> dict:
    answer = crud_answers.get_answer(db, answer_id)
    if answer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ответ {answer_id} не найден",
        )
    attempt = services_attempts.get_own_attempt(db, user, answer.attempt_id)
    services_attempts.ensure_in_progress(attempt)

    if payload.answer_comment is not None:
        answer.answer_comment = payload.answer_comment
    if payload.selected_device_id is not None:
        requirements = crud_requirements.get_requirements(db, attempt.task_id)
        index = _requirement_index(requirements, answer.part_parameter_id)
        if index is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Параметр ответа не входит в требования задания",
            )
        _get_device(db, payload.selected_device_id)
        answer.selected_device_id = payload.selected_device_id
        is_correct, score = _evaluate(
            db,
            attempt,
            requirements[index],
            index,
            requirements,
            payload.selected_device_id,
        )
        answer.is_correct = is_correct
        answer.score = score
    db.flush()
    return crud_answers.get_answer_detail(db, answer.id)
