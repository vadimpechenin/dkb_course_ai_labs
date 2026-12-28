"""Тесты API работают только с явно заданной TEST_DATABASE_URL.

Это предотвращает случайное выполнение тестов на рабочей/учебной БД из .env.
"""
import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.api.deps import get_db
from app.core.security import hash_password
from app.db.core.support.UUIDClass import UUIDClass
from app.db.models.user import User
from app.main import app

TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL")
engine = create_engine(TEST_DATABASE_URL, pool_pre_ping=True) if TEST_DATABASE_URL else None
TestingSessionLocal = (
    sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    if engine is not None else None
)


def override_get_db():
    if TestingSessionLocal is None:
        raise RuntimeError(
            "Для интеграционных тестов задайте TEST_DATABASE_URL на отдельную тестовую БД."
        )
    session = TestingSessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


@pytest.fixture()
def client():
    app.dependency_overrides[get_db] = override_get_db
    try:
        yield TestClient(app)
    finally:
        app.dependency_overrides.clear()


@pytest.fixture()
def blade_part_id(client):
    parts = client.get("/api/parts").json()
    return next(part["id"] for part in parts if part["code"] == "P-CB-01")


@pytest.fixture()
def shaft_part_id(client):
    parts = client.get("/api/parts").json()
    return next(part["id"] for part in parts if part["code"] == "P-SH-01")


TEST_PASSWORD = "Test1234!"


def _require_test_db() -> None:
    if TestingSessionLocal is None:
        pytest.skip("Для тестов задайте TEST_DATABASE_URL на отдельную тестовую БД")


@pytest.fixture()
def db_session():
    _require_test_db()
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


def create_user(
    db_session,
    role: str,
    *,
    is_active: bool = True,
    username: str | None = None,
) -> User:
    user = User(
        id=UUIDClass.geterateUUIDWithout_(),
        username=username or f"{role.lower()}_{uuid4().hex[:8]}",
        full_name=f"Тестовый {role}",
        role=role,
        password_hash=hash_password(TEST_PASSWORD),
        is_active=is_active,
    )
    db_session.add(user)
    db_session.commit()
    return user


def auth_headers(client, username: str, password: str = TEST_PASSWORD) -> dict:
    response = client.post(
        "/api/auth/login", json={"username": username, "password": password}
    )
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


@pytest.fixture()
def student(db_session):
    return create_user(db_session, "STUDENT")


@pytest.fixture()
def teacher(db_session):
    return create_user(db_session, "TEACHER")


@pytest.fixture()
def admin(db_session):
    return create_user(db_session, "ADMIN")


@pytest.fixture()
def student_headers(client, student):
    return auth_headers(client, student.username)


@pytest.fixture()
def teacher_headers(client, teacher):
    return auth_headers(client, teacher.username)


@pytest.fixture()
def admin_headers(client, admin):
    return auth_headers(client, admin.username)


@pytest.fixture()
def part_parameter_id(client, blade_part_id):
    parameters = client.get(f"/api/parts/{blade_part_id}/parameters").json()
    return parameters[0]["id"]


def create_task_with_requirement(
    client,
    teacher_headers,
    blade_part_id: str,
    part_parameter_id: str,
    *,
    is_active: bool = True,
) -> dict:
    """Задание с одним обязательным требованием (код задания уникален)."""
    task = client.post(
        "/api/lab-tasks",
        headers=teacher_headers,
        json={
            "code": f"T-{uuid4().hex[:8]}",
            "name": "Тестовое задание",
            "part_id": blade_part_id,
            "is_active": is_active,
        },
    )
    assert task.status_code == 201, task.text
    requirement = client.post(
        f"/api/lab-tasks/{task.json()['id']}/requirements",
        headers=teacher_headers,
        json={
            "part_parameter_id": part_parameter_id,
            "requirement_order": 1,
            "required": True,
        },
    )
    assert requirement.status_code == 201, requirement.text
    return task.json()
