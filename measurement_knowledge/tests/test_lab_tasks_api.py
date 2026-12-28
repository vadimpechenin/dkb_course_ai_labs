"""Тесты API лабораторных заданий."""
from uuid import uuid4

from tests.conftest import create_task_with_requirement


def _code() -> str:
    return f"T-{uuid4().hex[:8]}"


def test_list_lab_tasks_as_teacher(client, teacher_headers):
    response = client.get("/api/lab-tasks", headers=teacher_headers)

    assert response.status_code == 200
    assert any(task["code"] == "LAB-001" for task in response.json())


def test_list_lab_tasks_requires_auth(client):
    assert client.get("/api/lab-tasks").status_code == 401


def test_list_lab_tasks_student_sees_only_active(
    client, teacher_headers, student_headers, blade_part_id
):
    hidden_task = client.post(
        "/api/lab-tasks",
        headers=teacher_headers,
        json={
            "code": _code(),
            "name": "Скрытое задание",
            "part_id": blade_part_id,
            "is_active": False,
        },
    )
    assert hidden_task.status_code == 201

    response = client.get("/api/lab-tasks", headers=student_headers)

    assert response.status_code == 200
    codes = {task["code"] for task in response.json()}
    assert hidden_task.json()["code"] not in codes
    assert "LAB-001" in codes


def test_get_lab_task(client, teacher_headers):
    tasks = client.get("/api/lab-tasks", headers=teacher_headers).json()
    task_id = next(task["id"] for task in tasks if task["code"] == "LAB-001")

    response = client.get(f"/api/lab-tasks/{task_id}", headers=teacher_headers)

    assert response.status_code == 200
    assert response.json()["code"] == "LAB-001"


def test_get_unknown_lab_task(client, teacher_headers):
    response = client.get("/api/lab-tasks/unknown-id", headers=teacher_headers)

    assert response.status_code == 404


def test_create_lab_task(client, teacher_headers, blade_part_id):
    code = _code()

    response = client.post(
        "/api/lab-tasks",
        headers=teacher_headers,
        json={
            "code": code,
            "name": "Новое задание",
            "description": "Описание",
            "difficulty": "EASY",
            "part_id": blade_part_id,
        },
    )

    assert response.status_code == 201
    body = response.json()
    assert body["code"] == code
    assert body["is_active"] is True


def test_create_lab_task_duplicate_code(client, teacher_headers, blade_part_id):
    response = client.post(
        "/api/lab-tasks",
        headers=teacher_headers,
        json={"code": "LAB-001", "name": "Дубликат", "part_id": blade_part_id},
    )

    assert response.status_code == 409


def test_create_lab_task_unknown_part(client, teacher_headers):
    response = client.post(
        "/api/lab-tasks",
        headers=teacher_headers,
        json={"code": _code(), "name": "Без детали", "part_id": "unknown-part"},
    )

    assert response.status_code == 404


def test_create_lab_task_forbidden_for_student(client, student_headers, blade_part_id):
    response = client.post(
        "/api/lab-tasks",
        headers=student_headers,
        json={"code": _code(), "name": "Нельзя", "part_id": blade_part_id},
    )

    assert response.status_code == 403


def test_update_lab_task(client, teacher_headers, blade_part_id):
    created = client.post(
        "/api/lab-tasks",
        headers=teacher_headers,
        json={"code": _code(), "name": "Черновик", "part_id": blade_part_id},
    ).json()

    response = client.put(
        f"/api/lab-tasks/{created['id']}",
        headers=teacher_headers,
        json={"name": "Итоговое название", "is_active": False},
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Итоговое название"
    assert response.json()["is_active"] is False


def test_delete_lab_task(client, teacher_headers, blade_part_id):
    created = client.post(
        "/api/lab-tasks",
        headers=teacher_headers,
        json={"code": _code(), "name": "Удаляемое", "part_id": blade_part_id},
    ).json()

    response = client.delete(
        f"/api/lab-tasks/{created['id']}", headers=teacher_headers
    )

    assert response.status_code == 204
    assert (
        client.get(f"/api/lab-tasks/{created['id']}", headers=teacher_headers).status_code
        == 404
    )


def test_delete_lab_task_with_attempts(client, teacher_headers, student_headers, blade_part_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, _parameter_id(client, blade_part_id)
    )
    attempt = client.post(
        "/api/student-attempts",
        headers=student_headers,
        json={"task_id": task["id"]},
    )
    assert attempt.status_code == 201

    response = client.delete(
        f"/api/lab-tasks/{task['id']}", headers=teacher_headers
    )

    assert response.status_code == 409


def _parameter_id(client, part_id: str) -> str:
    parameters = client.get(f"/api/parts/{part_id}/parameters").json()
    return parameters[0]["id"]
