"""Тесты API требований к лабораторным заданиям."""
from uuid import uuid4

from tests.conftest import create_task_with_requirement


def _task_by_code(client, headers, code: str) -> dict:
    tasks = client.get("/api/lab-tasks", headers=headers).json()
    return next(task for task in tasks if task["code"] == code)


def _new_task(client, teacher_headers, blade_part_id) -> dict:
    response = client.post(
        "/api/lab-tasks",
        headers=teacher_headers,
        json={
            "code": f"T-{uuid4().hex[:8]}",
            "name": "Задание с требованиями",
            "part_id": blade_part_id,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()


def _part_parameters(client, part_id: str) -> list[dict]:
    return client.get(f"/api/parts/{part_id}/parameters").json()


def test_list_requirements_of_seeded_task(client, teacher_headers):
    task = _task_by_code(client, teacher_headers, "LAB-001")

    response = client.get(
        f"/api/lab-tasks/{task['id']}/requirements", headers=teacher_headers
    )

    assert response.status_code == 200
    body = response.json()
    assert body
    orders = [item["requirement_order"] for item in body]
    assert orders == sorted(orders)
    assert all(item["parameter_name"] for item in body)


def test_list_requirements_requires_auth(client, teacher_headers):
    task = _task_by_code(client, teacher_headers, "LAB-001")

    assert client.get(f"/api/lab-tasks/{task['id']}/requirements").status_code == 401


def test_list_requirements_unknown_task(client, teacher_headers):
    response = client.get(
        "/api/lab-tasks/unknown-task/requirements", headers=teacher_headers
    )

    assert response.status_code == 404


def test_create_requirement(client, teacher_headers, blade_part_id):
    task = _new_task(client, teacher_headers, blade_part_id)
    parameter_id = _part_parameters(client, blade_part_id)[0]["id"]

    response = client.post(
        f"/api/lab-tasks/{task['id']}/requirements",
        headers=teacher_headers,
        json={
            "part_parameter_id": parameter_id,
            "requirement_order": 1,
            "required": True,
            "additional_condition": {"accessibility": "ACCESSIBLE"},
        },
    )

    assert response.status_code == 201
    body = response.json()
    assert body["part_parameter_id"] == parameter_id
    assert body["additional_condition"] == {"accessibility": "ACCESSIBLE"}
    assert body["parameter_name"]


def test_create_requirement_duplicate_parameter(client, teacher_headers, blade_part_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, _part_parameters(client, blade_part_id)[0]["id"]
    )
    requirement = client.get(
        f"/api/lab-tasks/{task['id']}/requirements", headers=teacher_headers
    ).json()[0]

    response = client.post(
        f"/api/lab-tasks/{task['id']}/requirements",
        headers=teacher_headers,
        json={
            "part_parameter_id": requirement["part_parameter_id"],
            "requirement_order": 2,
        },
    )

    assert response.status_code == 409


def test_create_requirement_duplicate_order(client, teacher_headers, blade_part_id):
    parameters = _part_parameters(client, blade_part_id)
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, parameters[0]["id"]
    )

    response = client.post(
        f"/api/lab-tasks/{task['id']}/requirements",
        headers=teacher_headers,
        json={"part_parameter_id": parameters[1]["id"], "requirement_order": 1},
    )

    assert response.status_code == 409


def test_create_requirement_parameter_of_other_part(client, teacher_headers, blade_part_id, shaft_part_id):
    task = _new_task(client, teacher_headers, blade_part_id)
    foreign_parameter = _part_parameters(client, shaft_part_id)[0]["id"]

    response = client.post(
        f"/api/lab-tasks/{task['id']}/requirements",
        headers=teacher_headers,
        json={"part_parameter_id": foreign_parameter, "requirement_order": 1},
    )

    assert response.status_code == 400


def test_create_requirement_unknown_parameter(client, teacher_headers, blade_part_id):
    task = _new_task(client, teacher_headers, blade_part_id)

    response = client.post(
        f"/api/lab-tasks/{task['id']}/requirements",
        headers=teacher_headers,
        json={"part_parameter_id": "unknown-parameter", "requirement_order": 1},
    )

    assert response.status_code == 404


def test_create_requirement_invalid_context(client, teacher_headers, blade_part_id):
    task = _new_task(client, teacher_headers, blade_part_id)
    parameter_id = _part_parameters(client, blade_part_id)[0]["id"]

    response = client.post(
        f"/api/lab-tasks/{task['id']}/requirements",
        headers=teacher_headers,
        json={
            "part_parameter_id": parameter_id,
            "requirement_order": 1,
            "additional_condition": {"material": "STEEL"},
        },
    )

    assert response.status_code == 422


def test_create_requirement_forbidden_for_student(client, student_headers, teacher_headers, blade_part_id):
    task = _new_task(client, teacher_headers, blade_part_id)
    parameter_id = _part_parameters(client, blade_part_id)[0]["id"]

    response = client.post(
        f"/api/lab-tasks/{task['id']}/requirements",
        headers=student_headers,
        json={"part_parameter_id": parameter_id, "requirement_order": 1},
    )

    assert response.status_code == 403


def test_update_requirement(client, teacher_headers, blade_part_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, _part_parameters(client, blade_part_id)[0]["id"]
    )
    requirement = client.get(
        f"/api/lab-tasks/{task['id']}/requirements", headers=teacher_headers
    ).json()[0]

    response = client.put(
        f"/api/task-requirements/{requirement['id']}",
        headers=teacher_headers,
        json={"required": False, "additional_condition": {"rotation_available": True}},
    )

    assert response.status_code == 200
    assert response.json()["required"] is False
    assert response.json()["additional_condition"] == {"rotation_available": True}


def test_update_unknown_requirement(client, teacher_headers):
    response = client.put(
        "/api/task-requirements/unknown-id",
        headers=teacher_headers,
        json={"required": False},
    )

    assert response.status_code == 404


def test_delete_requirement(client, teacher_headers, blade_part_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, _part_parameters(client, blade_part_id)[0]["id"]
    )
    requirement = client.get(
        f"/api/lab-tasks/{task['id']}/requirements", headers=teacher_headers
    ).json()[0]

    response = client.delete(
        f"/api/task-requirements/{requirement['id']}", headers=teacher_headers
    )

    assert response.status_code == 204
    assert (
        client.get(
            f"/api/lab-tasks/{task['id']}/requirements", headers=teacher_headers
        ).json()
        == []
    )


def test_delete_requirement_with_attempts(client, teacher_headers, student_headers, blade_part_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, _part_parameters(client, blade_part_id)[0]["id"]
    )
    requirement = client.get(
        f"/api/lab-tasks/{task['id']}/requirements", headers=teacher_headers
    ).json()[0]
    attempt = client.post(
        "/api/student-attempts", headers=student_headers, json={"task_id": task["id"]}
    )
    assert attempt.status_code == 201

    response = client.delete(
        f"/api/task-requirements/{requirement['id']}", headers=teacher_headers
    )

    assert response.status_code == 409
