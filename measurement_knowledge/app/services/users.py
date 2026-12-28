"""Сервис пользователей учебного модуля."""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.crud import users as crud_users
from app.db.core.support.UUIDClass import UUIDClass
from app.db.models.user import User
from app.schemas.users import UserCreate, UserUpdate


def list_users(
    db: Session,
    *,
    role: str | None = None,
    is_active: bool | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[User]:
    return crud_users.get_users(
        db, role=role, is_active=is_active, skip=skip, limit=limit
    )


def list_students(
    db: Session,
    *,
    is_active: bool | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[User]:
    """Список студентов для преподавателя: только роль STUDENT."""
    return crud_users.get_users(
        db, role="STUDENT", is_active=is_active, skip=skip, limit=limit
    )


def get_user(db: Session, user_id: str) -> User:
    user = crud_users.get_user(db, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Пользователь {user_id} не найден",
        )
    return user


def _ensure_username_free(db: Session, username: str, user_id: str | None = None) -> None:
    existing = crud_users.get_user_by_username(db, username)
    if existing is not None and existing.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Логин {username} уже занят",
        )


def create_user(db: Session, payload: UserCreate) -> User:
    _ensure_username_free(db, payload.username)
    user = User(
        id=UUIDClass.geterateUUIDWithout_(),
        username=payload.username,
        full_name=payload.full_name,
        role=payload.role,
        password_hash=hash_password(payload.password),
        is_active=payload.is_active,
    )
    db.add(user)
    db.flush()
    return user


def update_user(db: Session, user_id: str, payload: UserUpdate) -> User:
    user = get_user(db, user_id)
    if payload.username is not None:
        _ensure_username_free(db, payload.username, user.id)
        user.username = payload.username
    if payload.full_name is not None:
        user.full_name = payload.full_name
    if payload.role is not None:
        user.role = payload.role
    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.password is not None:
        user.password_hash = hash_password(payload.password)
    db.flush()
    return user
