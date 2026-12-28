"""Тесты API пользователей учебного модуля."""
from uuid import uuid4

from tests.conftest import TEST_PASSWORD


def _username() -> str:
    return f"user_{uuid4().hex[:8]}"


def test_list_users_as_admin(client, admin_headers, student):
    response = client.get(
        "/api/users", headers=admin_headers, params={"limit": 500}
    )

    assert response.status_code == 200
    body = response.json()
    assert any(item["id"] == student.id for item in body)
    assert all("password_hash" not in item for item in body)


def test_list_users_forbidden_for_teacher(client, teacher_headers):
    response = client.get("/api/users", headers=teacher_headers)

    assert response.status_code == 403


def test_list_users_filter_by_role(client, admin_headers, student):
    response = client.get(
        "/api/users", headers=admin_headers, params={"role": "STUDENT"}
    )

    assert response.status_code == 200
    assert all(item["role"] == "STUDENT" for item in response.json())


def test_create_user(client, admin_headers):
    username = _username()

    response = client.post(
        "/api/users",
        headers=admin_headers,
        json={
            "username": username,
            "full_name": "Новый студент",
            "role": "STUDENT",
            "password": "Secret123",
        },
    )

    assert response.status_code == 201
    body = response.json()
    assert body["username"] == username
    assert body["is_active"] is True
    assert "password_hash" not in body
    login = client.post(
        "/api/auth/login", json={"username": username, "password": "Secret123"}
    )
    assert login.status_code == 200


def test_create_user_duplicate_username(client, admin_headers, student):
    response = client.post(
        "/api/users",
        headers=admin_headers,
        json={
            "username": student.username,
            "full_name": "Дубликат",
            "role": "STUDENT",
            "password": TEST_PASSWORD,
        },
    )

    assert response.status_code == 409


def test_create_user_forbidden_for_teacher(client, teacher_headers):
    response = client.post(
        "/api/users",
        headers=teacher_headers,
        json={
            "username": _username(),
            "full_name": "Нельзя",
            "role": "STUDENT",
            "password": TEST_PASSWORD,
        },
    )

    assert response.status_code == 403


def test_get_user_by_id(client, admin_headers, student):
    response = client.get(f"/api/users/{student.id}", headers=admin_headers)

    assert response.status_code == 200
    assert response.json()["id"] == student.id


def test_get_unknown_user(client, admin_headers):
    response = client.get("/api/users/unknown-id", headers=admin_headers)

    assert response.status_code == 404


def test_update_user_password_and_role(client, admin_headers, student):
    response = client.put(
        f"/api/users/{student.id}",
        headers=admin_headers,
        json={"role": "TEACHER", "password": "NewSecret123"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["role"] == "TEACHER"
    assert "password_hash" not in body
    login = client.post(
        "/api/auth/login",
        json={"username": student.username, "password": "NewSecret123"},
    )
    assert login.status_code == 200


def test_update_user_duplicate_username(client, admin_headers, student, teacher):
    response = client.put(
        f"/api/users/{student.id}",
        headers=admin_headers,
        json={"username": teacher.username},
    )

    assert response.status_code == 409


def test_list_students_for_teacher(client, teacher_headers, student):
    response = client.get(
        "/api/users/students", headers=teacher_headers, params={"limit": 500}
    )

    assert response.status_code == 200
    body = response.json()
    assert any(item["id"] == student.id for item in body)
    assert all(item["role"] == "STUDENT" for item in body)
    assert all("password_hash" not in item for item in body)


def test_list_students_forbidden_for_student(client, student_headers):
    response = client.get("/api/users/students", headers=student_headers)

    assert response.status_code == 403
