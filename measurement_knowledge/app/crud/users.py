"""Запросы к таблице users.

CRUD-методы не вызывают commit(): транзакцией управляет зависимость get_db.
"""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.user import User


def get_users(
    db: Session,
    *,
    role: str | None = None,
    is_active: bool | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[User]:
    stmt = select(User).order_by(User.username)
    if role:
        stmt = stmt.where(User.role == role)
    if is_active is not None:
        stmt = stmt.where(User.is_active.is_(is_active))
    return list(db.scalars(stmt.offset(skip).limit(limit)))


def get_user(db: Session, user_id: str) -> User | None:
    return db.get(User, user_id)


def get_user_by_username(db: Session, username: str) -> User | None:
    return db.scalar(select(User).where(User.username == username))
