"""Тесты API работают только с явно заданной TEST_DATABASE_URL.

Это предотвращает случайное выполнение тестов на рабочей/учебной БД из .env.
"""
import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.api.deps import get_db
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
