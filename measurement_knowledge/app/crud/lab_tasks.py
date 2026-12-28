"""Запросы к таблице lab_tasks."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.lab_task import LabTask


def get_lab_tasks(
    db: Session,
    *,
    is_active: bool | None = None,
    difficulty: str | None = None,
    part_id: str | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[LabTask]:
    stmt = select(LabTask).order_by(LabTask.code)
    if is_active is not None:
        stmt = stmt.where(LabTask.is_active.is_(is_active))
    if difficulty:
        stmt = stmt.where(LabTask.difficulty == difficulty)
    if part_id:
        stmt = stmt.where(LabTask.part_id == part_id)
    return list(db.scalars(stmt.offset(skip).limit(limit)))


def get_lab_task(db: Session, task_id: str) -> LabTask | None:
    return db.get(LabTask, task_id)


def get_lab_task_by_code(db: Session, code: str) -> LabTask | None:
    return db.scalar(select(LabTask).where(LabTask.code == code))
