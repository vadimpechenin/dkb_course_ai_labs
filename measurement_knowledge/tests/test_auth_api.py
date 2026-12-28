"""Тесты авторизации учебного модуля."""
from tests.conftest import TEST_PASSWORD, auth_headers, create_user


def test_login_returns_token_and_user_without_password(client, student):
    response = client.post(
        "/api/auth/login",
        json={"username": student.username, "password": TEST_PASSWORD},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["user"]["username"] == student.username
    assert body["user"]["role"] == "STUDENT"
    assert "password_hash" not in body["user"]
    assert "password" not in body["user"]


def test_login_wrong_password(client, student):
    response = client.post(
        "/api/auth/login",
        json={"username": student.username, "password": "wrong-password"},
    )

    assert response.status_code == 401
    assert response.headers["WWW-Authenticate"] == "Bearer"


def test_login_unknown_user(client):
    response = client.post(
        "/api/auth/login",
        json={"username": "no_such_user_xyz", "password": TEST_PASSWORD},
    )

    assert response.status_code == 401


def test_login_inactive_user(client, db_session):
    user = create_user(db_session, "STUDENT", is_active=False)

    response = client.post(
        "/api/auth/login",
        json={"username": user.username, "password": TEST_PASSWORD},
    )

    assert response.status_code == 403


def test_me_requires_token(client):
    response = client.get("/api/users/me")

    assert response.status_code == 401


def test_me_with_invalid_token(client):
    response = client.get(
        "/api/users/me", headers={"Authorization": "Bearer not-a-token"}
    )

    assert response.status_code == 401


def test_me_returns_current_user(client, student):
    headers = auth_headers(client, student.username)

    response = client.get("/api/users/me", headers=headers)

    assert response.status_code == 200
    assert response.json()["id"] == student.id
    assert "password_hash" not in response.json()
