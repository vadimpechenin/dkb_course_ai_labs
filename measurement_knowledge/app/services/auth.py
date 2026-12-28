"""Авторизация учебного модуля: вход по логину и паролю."""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_access_token, verify_password
from app.crud import users as crud_users
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.users import UserOut

_UNAUTHORIZED_HEADERS = {"WWW-Authenticate": "Bearer"}


def login(db: Session, payload: LoginRequest) -> TokenResponse:
    user = crud_users.get_user_by_username(db, payload.username)
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный логин или пароль",
            headers=_UNAUTHORIZED_HEADERS,
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Пользователь заблокирован",
        )
    return TokenResponse(
        access_token=create_access_token(user.id, user.role),
        user=UserOut.model_validate(user),
    )
