"""Сервис требований к лабораторным заданиям."""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.crud import parameters as crud_parameters
from app.crud import student_attempts as crud_attempts
from app.crud import task_requirements as crud_requirements
from app.db.core.support.UUIDClass import UUIDClass
from app.db.models.task_requirement import TaskRequirement
from app.schemas.task_requirements import (
    TaskRequirementCreate,
    TaskRequirementUpdate,
)
from app.services import lab_tasks as services_lab_tasks


def list_requirements(db: Session, task_id: str) -> list[dict]:
    services_lab_tasks.get_lab_task(db, task_id)
    return crud_requirements.get_requirement_details(db, task_id)


def _get_requirement(db: Session, requirement_id: str) -> TaskRequirement:
    requirement = crud_requirements.get_requirement(db, requirement_id)
    if requirement is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Требование {requirement_id} не найдено",
        )
    return requirement


def _ensure_parameter_of_part(db: Session, task_id: str, part_parameter_id: str) -> None:
    """Параметр требования должен относиться к детали задания."""
    task = services_lab_tasks.get_lab_task(db, task_id)
    parameter = crud_parameters.get_part_parameter(db, part_parameter_id)
    if parameter is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Параметр детали {part_parameter_id} не найден",
        )
    if parameter.part_id != task.part_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Параметр не относится к детали лабораторного задания",
        )


def _ensure_unique(
    db: Session,
    task_id: str,
    part_parameter_id: str,
    requirement_order: int,
    requirement_id: str | None = None,
) -> None:
    same_parameter = crud_requirements.get_by_task_and_parameter(
        db, task_id, part_parameter_id
    )
    if same_parameter is not None and same_parameter.id != requirement_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Этот параметр уже включён в требования задания",
        )
    same_order = crud_requirements.get_by_task_and_order(
        db, task_id, requirement_order
    )
    if same_order is not None and same_order.id != requirement_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Порядковый номер {requirement_order} уже занят в задании",
        )


def create_requirement(
    db: Session, task_id: str, payload: TaskRequirementCreate
) -> dict:
    _ensure_parameter_of_part(db, task_id, payload.part_parameter_id)
    _ensure_unique(
        db, task_id, payload.part_parameter_id, payload.requirement_order
    )
    requirement = TaskRequirement(
        id=UUIDClass.geterateUUIDWithout_(),
        task_id=task_id,
        part_parameter_id=payload.part_parameter_id,
        requirement_order=payload.requirement_order,
        required=payload.required,
        additional_condition=payload.additional_condition,
    )
    db.add(requirement)
    db.flush()
    return crud_requirements.get_requirement_detail(db, requirement.id)


def update_requirement(
    db: Session, requirement_id: str, payload: TaskRequirementUpdate
) -> dict:
    requirement = _get_requirement(db, requirement_id)
    part_parameter_id = payload.part_parameter_id or requirement.part_parameter_id
    requirement_order = (
        payload.requirement_order
        if payload.requirement_order is not None
        else requirement.requirement_order
    )
    if payload.part_parameter_id is not None:
        _ensure_parameter_of_part(db, requirement.task_id, part_parameter_id)
    _ensure_unique(
        db,
        requirement.task_id,
        part_parameter_id,
        requirement_order,
        requirement.id,
    )
    requirement.part_parameter_id = part_parameter_id
    requirement.requirement_order = requirement_order
    if payload.required is not None:
        requirement.required = payload.required
    if payload.additional_condition is not None:
        requirement.additional_condition = payload.additional_condition
    db.flush()
    return crud_requirements.get_requirement_detail(db, requirement.id)


def delete_requirement(db: Session, requirement_id: str) -> None:
    requirement = _get_requirement(db, requirement_id)
    # Попытки ссылаются на параметры требований, поэтому при наличии попыток
    # состав требований задания менять нельзя
    if crud_attempts.has_attempts_for_task(db, requirement.task_id):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Нельзя удалить требование: по заданию уже есть попытки выполнения",
        )
    db.delete(requirement)
    db.flush()
