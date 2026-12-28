"""Пользователи учебного модуля."""
from fastapi import APIRouter, Query, status

from app.api.deps import AdminUser, CurrentUser, DbSession
from app.schemas.users import UserCreate, UserOut, UserUpdate
from app.services import users as services_users

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserOut])
def list_users(
    db: DbSession,
    _: AdminUser,
    role: str | None = None,
    is_active: bool | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
):
    return services_users.list_users(
        db, role=role, is_active=is_active, skip=skip, limit=limit
    )


@router.get("/me", response_model=UserOut)
def get_me(user: CurrentUser):
    return user


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: str, db: DbSession, _: AdminUser):
    return services_users.get_user(db, user_id)


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(payload: UserCreate, db: DbSession, _: AdminUser):
    return services_users.create_user(db, payload)


@router.put("/{user_id}", response_model=UserOut)
def update_user(user_id: str, payload: UserUpdate, db: DbSession, _: AdminUser):
    return services_users.update_user(db, user_id, payload)
