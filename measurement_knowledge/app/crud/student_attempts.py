"""Запросы к таблице student_attempts."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.lab_task import LabTask
from app.db.models.student_attempt import StudentAttempt
from app.db.models.user import User


def get_attempts(
    db: Session,
    *,
    user_id: str | None = None,
    task_id: str | None = None,
    status: str | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[StudentAttempt]:
    stmt = select(StudentAttempt).order_by(StudentAttempt.started_at.desc())
    if user_id:
        stmt = stmt.where(StudentAttempt.user_id == user_id)
    if task_id:
        stmt = stmt.where(StudentAttempt.task_id == task_id)
    if status:
        stmt = stmt.where(StudentAttempt.status == status)
    return list(db.scalars(stmt.offset(skip).limit(limit)))


def get_attempt(db: Session, attempt_id: str) -> StudentAttempt | None:
    return db.get(StudentAttempt, attempt_id)


def get_active_attempt(
    db: Session, user_id: str, task_id: str
) -> StudentAttempt | None:
    return db.scalar(
        select(StudentAttempt).where(
            StudentAttempt.user_id == user_id,
            StudentAttempt.task_id == task_id,
            StudentAttempt.status == "IN_PROGRESS",
        )
    )


def has_attempts_for_task(db: Session, task_id: str) -> bool:
    return (
        db.scalar(
            select(StudentAttempt.id).where(StudentAttempt.task_id == task_id).limit(1)
        )
        is not None
    )


def get_attempt_details(db: Session, attempt_ids: list[str]) -> dict[str, dict]:
    """Сведения о попытках вместе с логином студента и кодом/названием задания."""
    if not attempt_ids:
        return {}
    stmt = (
        select(
            StudentAttempt.id,
            User.username,
            LabTask.code,
            LabTask.name,
        )
        .join(User, User.id == StudentAttempt.user_id)
        .join(LabTask, LabTask.id == StudentAttempt.task_id)
        .where(StudentAttempt.id.in_(attempt_ids))
    )
    return {
        attempt_id: {"username": username, "task_code": code, "task_name": name}
        for attempt_id, username, code, name in db.execute(stmt).all()
    }
