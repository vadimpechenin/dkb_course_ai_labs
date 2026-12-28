"""Сервис лабораторных заданий."""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.crud import lab_tasks as crud_lab_tasks
from app.crud import parts as crud_parts
from app.crud import student_attempts as crud_attempts
from app.db.core.support.UUIDClass import UUIDClass
from app.db.models.lab_task import LabTask
from app.db.models.user import User
from app.schemas.lab_tasks import LabTaskCreate, LabTaskUpdate


def list_lab_tasks(
    db: Session,
    user: User,
    *,
    is_active: bool | None = None,
    difficulty: str | None = None,
    part_id: str | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[LabTask]:
    # Студент видит только доступные (опубликованные) задания
    if user.role == "STUDENT":
        is_active = True
    return crud_lab_tasks.get_lab_tasks(
        db,
        is_active=is_active,
        difficulty=difficulty,
        part_id=part_id,
        skip=skip,
        limit=limit,
    )


def get_lab_task(db: Session, task_id: str) -> LabTask:
    task = crud_lab_tasks.get_lab_task(db, task_id)
    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Лабораторное задание {task_id} не найдено",
        )
    return task


def _ensure_code_free(db: Session, code: str, task_id: str | None = None) -> None:
    existing = crud_lab_tasks.get_lab_task_by_code(db, code)
    if existing is not None and existing.id != task_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Код задания {code} уже используется",
        )


def _ensure_part_exists(db: Session, part_id: str) -> None:
    if crud_parts.get_part(db, part_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Деталь {part_id} не найдена",
        )


def create_lab_task(db: Session, payload: LabTaskCreate) -> LabTask:
    _ensure_code_free(db, payload.code)
    _ensure_part_exists(db, payload.part_id)
    task = LabTask(
        id=UUIDClass.geterateUUIDWithout_(),
        code=payload.code,
        name=payload.name,
        description=payload.description,
        difficulty=payload.difficulty,
        part_id=payload.part_id,
        is_active=payload.is_active,
    )
    db.add(task)
    db.flush()
    return task


def update_lab_task(db: Session, task_id: str, payload: LabTaskUpdate) -> LabTask:
    task = get_lab_task(db, task_id)
    if payload.code is not None:
        _ensure_code_free(db, payload.code, task.id)
        task.code = payload.code
    if payload.part_id is not None:
        _ensure_part_exists(db, payload.part_id)
        task.part_id = payload.part_id
    if payload.name is not None:
        task.name = payload.name
    if payload.description is not None:
        task.description = payload.description
    if payload.difficulty is not None:
        task.difficulty = payload.difficulty
    if payload.is_active is not None:
        task.is_active = payload.is_active
    db.flush()
    return task


def delete_lab_task(db: Session, task_id: str) -> None:
    task = get_lab_task(db, task_id)
    # student_attempts.task_id объявлен с ON DELETE RESTRICT
    if crud_attempts.has_attempts_for_task(db, task.id):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Нельзя удалить задание: по нему уже есть попытки выполнения",
        )
    db.delete(task)
    db.flush()
