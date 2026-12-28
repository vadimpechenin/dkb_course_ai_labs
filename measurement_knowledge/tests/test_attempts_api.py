"""Тесты API попыток, рекомендаций и ответов учебного модуля."""
from tests.conftest import create_task_with_requirement, create_user, auth_headers


def _task_by_code(client, headers, code: str) -> dict:
    tasks = client.get("/api/lab-tasks", headers=headers).json()
    return next(task for task in tasks if task["code"] == code)


def _requirements(client, headers, task_id: str) -> list[dict]:
    return client.get(f"/api/lab-tasks/{task_id}/requirements", headers=headers).json()


def _start_attempt(client, headers, task_id: str) -> dict:
    response = client.post(
        "/api/student-attempts", headers=headers, json={"task_id": task_id}
    )
    assert response.status_code == 201, response.text
    return response.json()


def _generate_recommendations(client, headers, attempt_id: str) -> list[dict]:
    response = client.post(
        f"/api/student-attempts/{attempt_id}/recommendations", headers=headers
    )
    assert response.status_code == 200, response.text
    return response.json()


def test_create_attempt(client, teacher_headers, student_headers):
    task = _task_by_code(client, teacher_headers, "LAB-001")

    attempt = _start_attempt(client, student_headers, task["id"])

    assert attempt["status"] == "IN_PROGRESS"
    assert attempt["task_id"] == task["id"]
    assert attempt["score"] is None
    assert attempt["task_code"] == "LAB-001"


def test_create_attempt_unknown_task(client, student_headers):
    response = client.post(
        "/api/student-attempts", headers=student_headers, json={"task_id": "unknown"}
    )

    assert response.status_code == 404


def test_create_attempt_inactive_task(client, teacher_headers, student_headers, blade_part_id):
    response = client.post(
        "/api/lab-tasks",
        headers=teacher_headers,
        json={
            "code": "T-INACTIVE",
            "name": "Недоступное задание",
            "part_id": blade_part_id,
            "is_active": False,
        },
    )
    task_id = response.json()["id"]

    attempt = client.post(
        "/api/student-attempts", headers=student_headers, json={"task_id": task_id}
    )

    assert attempt.status_code == 409


def test_create_attempt_duplicate_active(client, teacher_headers, student_headers):
    task = _task_by_code(client, teacher_headers, "LAB-002")
    _start_attempt(client, student_headers, task["id"])

    response = client.post(
        "/api/student-attempts", headers=student_headers, json={"task_id": task["id"]}
    )

    assert response.status_code == 409


def test_create_attempt_forbidden_for_teacher(client, teacher_headers):
    task = _task_by_code(client, teacher_headers, "LAB-001")

    response = client.post(
        "/api/student-attempts", headers=teacher_headers, json={"task_id": task["id"]}
    )

    assert response.status_code == 403


def test_list_attempts_student_sees_only_own(client, teacher_headers, student_headers, db_session):
    task = _task_by_code(client, teacher_headers, "LAB-003")
    attempt = _start_attempt(client, student_headers, task["id"])

    response = client.get("/api/student-attempts", headers=student_headers)

    assert response.status_code == 200
    body = response.json()
    assert body
    assert all(item["user_id"] == attempt["user_id"] for item in body)


def test_get_attempt_of_another_student_forbidden(client, teacher_headers, student_headers, db_session):
    task = _task_by_code(client, teacher_headers, "LAB-004")
    attempt = _start_attempt(client, student_headers, task["id"])
    other = create_user(db_session, "STUDENT")
    other_headers = auth_headers(client, other.username)

    response = client.get(f"/api/student-attempts/{attempt['id']}", headers=other_headers)

    assert response.status_code == 403


def test_get_unknown_attempt(client, student_headers):
    response = client.get("/api/student-attempts/unknown-id", headers=student_headers)

    assert response.status_code == 404


def test_generate_recommendations(client, teacher_headers, student_headers):
    task = _task_by_code(client, teacher_headers, "LAB-001")
    attempt = _start_attempt(client, student_headers, task["id"])

    recommendations = _generate_recommendations(client, student_headers, attempt["id"])

    requirements = _requirements(client, teacher_headers, task["id"])
    assert {item["part_parameter_id"] for item in recommendations} == {
        requirement["part_parameter_id"] for requirement in requirements
    }
    assert all(item["device_code"] and item["device_name"] for item in recommendations)
    assert all(item["recommendation_rank"] >= 1 for item in recommendations)


def test_generate_recommendations_unknown_parameter(client, teacher_headers, student_headers):
    task = _task_by_code(client, teacher_headers, "LAB-001")
    attempt = _start_attempt(client, student_headers, task["id"])

    response = client.post(
        f"/api/student-attempts/{attempt['id']}/recommendations",
        headers=student_headers,
        json={"part_parameter_ids": ["unknown-parameter"]},
    )

    assert response.status_code == 404


def test_list_recommendations_before_generation_is_empty(client, teacher_headers, student_headers):
    task = _task_by_code(client, teacher_headers, "LAB-005")
    attempt = _start_attempt(client, student_headers, task["id"])

    response = client.get(
        f"/api/student-attempts/{attempt['id']}/recommendations",
        headers=student_headers,
    )

    assert response.status_code == 200
    assert response.json() == []


def test_answer_correct_device(client, teacher_headers, student_headers, blade_part_id, part_parameter_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, part_parameter_id
    )
    attempt = _start_attempt(client, student_headers, task["id"])
    recommendations = _generate_recommendations(client, student_headers, attempt["id"])
    recommended_device = recommendations[0]["device_id"]

    response = client.post(
        f"/api/student-attempts/{attempt['id']}/answers",
        headers=student_headers,
        json={
            "part_parameter_id": part_parameter_id,
            "selected_device_id": recommended_device,
            "answer_comment": "Выбран по рекомендации",
        },
    )

    assert response.status_code == 201
    body = response.json()
    assert body["is_correct"] is True
    assert float(body["score"]) == 100.0
    assert body["device_code"]


def test_answer_duplicate_requirement(client, teacher_headers, student_headers, blade_part_id, part_parameter_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, part_parameter_id
    )
    attempt = _start_attempt(client, student_headers, task["id"])
    recommendations = _generate_recommendations(client, student_headers, attempt["id"])
    payload = {
        "part_parameter_id": part_parameter_id,
        "selected_device_id": recommendations[0]["device_id"],
    }
    assert (
        client.post(
            f"/api/student-attempts/{attempt['id']}/answers",
            headers=student_headers,
            json=payload,
        ).status_code
        == 201
    )

    response = client.post(
        f"/api/student-attempts/{attempt['id']}/answers",
        headers=student_headers,
        json=payload,
    )

    assert response.status_code == 409


def test_answer_parameter_not_in_requirements(client, teacher_headers, student_headers, blade_part_id):
    parameters = client.get(f"/api/parts/{blade_part_id}/parameters").json()
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, parameters[0]["id"]
    )
    attempt = _start_attempt(client, student_headers, task["id"])
    devices = client.get("/api/devices").json()

    response = client.post(
        f"/api/student-attempts/{attempt['id']}/answers",
        headers=student_headers,
        json={
            "part_parameter_id": parameters[1]["id"],
            "selected_device_id": devices[0]["id"],
        },
    )

    assert response.status_code == 400


def test_answer_unknown_device(client, teacher_headers, student_headers, blade_part_id, part_parameter_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, part_parameter_id
    )
    attempt = _start_attempt(client, student_headers, task["id"])

    response = client.post(
        f"/api/student-attempts/{attempt['id']}/answers",
        headers=student_headers,
        json={
            "part_parameter_id": part_parameter_id,
            "selected_device_id": "unknown-device",
        },
    )

    assert response.status_code == 404


def test_update_answer_to_wrong_device(client, teacher_headers, student_headers, blade_part_id, part_parameter_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, part_parameter_id
    )
    attempt = _start_attempt(client, student_headers, task["id"])
    recommendations = _generate_recommendations(client, student_headers, attempt["id"])
    recommended_ids = {item["device_id"] for item in recommendations}
    wrong_device = next(
        device for device in client.get("/api/devices").json()
        if device["id"] not in recommended_ids
    )
    answer = client.post(
        f"/api/student-attempts/{attempt['id']}/answers",
        headers=student_headers,
        json={
            "part_parameter_id": part_parameter_id,
            "selected_device_id": recommendations[0]["device_id"],
        },
    ).json()

    response = client.put(
        f"/api/attempt-answers/{answer['id']}",
        headers=student_headers,
        json={"selected_device_id": wrong_device["id"], "answer_comment": "Исправлено"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["is_correct"] is False
    assert float(body["score"]) == 0.0
    assert body["answer_comment"] == "Исправлено"


def test_complete_attempt_requires_required_answers(client, teacher_headers, student_headers, blade_part_id, part_parameter_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, part_parameter_id
    )
    attempt = _start_attempt(client, student_headers, task["id"])

    response = client.post(
        f"/api/student-attempts/{attempt['id']}/complete",
        headers=student_headers,
        json={},
    )

    assert response.status_code == 409


def test_full_attempt_flow_scores_100(client, teacher_headers, student_headers):
    task = _task_by_code(client, teacher_headers, "LAB-001")
    requirements = _requirements(client, teacher_headers, task["id"])
    attempt = _start_attempt(client, student_headers, task["id"])
    recommendations = _generate_recommendations(client, student_headers, attempt["id"])

    best_device = {}
    for item in recommendations:
        if (
            item["part_parameter_id"] not in best_device
            or item["recommendation_rank"]
            < best_device[item["part_parameter_id"]]["recommendation_rank"]
        ):
            best_device[item["part_parameter_id"]] = item

    for requirement in requirements:
        if not requirement["required"]:
            continue
        answer = client.post(
            f"/api/student-attempts/{attempt['id']}/answers",
            headers=student_headers,
            json={
                "part_parameter_id": requirement["part_parameter_id"],
                "selected_device_id": best_device[requirement["part_parameter_id"]]["device_id"],
            },
        )
        assert answer.status_code == 201, answer.text
        assert answer.json()["is_correct"] is True

    response = client.post(
        f"/api/student-attempts/{attempt['id']}/complete",
        headers=student_headers,
        json={"comments": "Задание выполнено"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "COMPLETED"
    assert float(body["score"]) == 100.0
    assert body["completed_at"] is not None
    assert body["comments"] == "Задание выполнено"


def test_complete_attempt_twice_conflict(client, teacher_headers, student_headers, blade_part_id, part_parameter_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, part_parameter_id
    )
    attempt = _start_attempt(client, student_headers, task["id"])
    recommendations = _generate_recommendations(client, student_headers, attempt["id"])
    assert (
        client.post(
            f"/api/student-attempts/{attempt['id']}/answers",
            headers=student_headers,
            json={
                "part_parameter_id": part_parameter_id,
                "selected_device_id": recommendations[0]["device_id"],
            },
        ).status_code
        == 201
    )
    assert (
        client.post(
            f"/api/student-attempts/{attempt['id']}/complete",
            headers=student_headers,
            json={},
        ).status_code
        == 200
    )

    response = client.post(
        f"/api/student-attempts/{attempt['id']}/complete",
        headers=student_headers,
        json={},
    )

    assert response.status_code == 409


def test_answers_are_locked_after_completion(client, teacher_headers, student_headers, blade_part_id, part_parameter_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, part_parameter_id
    )
    attempt = _start_attempt(client, student_headers, task["id"])
    recommendations = _generate_recommendations(client, student_headers, attempt["id"])
    answer = client.post(
        f"/api/student-attempts/{attempt['id']}/answers",
        headers=student_headers,
        json={
            "part_parameter_id": part_parameter_id,
            "selected_device_id": recommendations[0]["device_id"],
        },
    ).json()
    assert (
        client.post(
            f"/api/student-attempts/{attempt['id']}/complete",
            headers=student_headers,
            json={},
        ).status_code
        == 200
    )

    update = client.put(
        f"/api/attempt-answers/{answer['id']}",
        headers=student_headers,
        json={"answer_comment": "Поздно"},
    )
    generate = client.post(
        f"/api/student-attempts/{attempt['id']}/recommendations",
        headers=student_headers,
    )

    assert update.status_code == 409
    assert generate.status_code == 409


def test_teacher_can_view_attempt_answers(client, teacher_headers, student_headers, blade_part_id, part_parameter_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, part_parameter_id
    )
    attempt = _start_attempt(client, student_headers, task["id"])
    recommendations = _generate_recommendations(client, student_headers, attempt["id"])
    answer = client.post(
        f"/api/student-attempts/{attempt['id']}/answers",
        headers=student_headers,
        json={
            "part_parameter_id": part_parameter_id,
            "selected_device_id": recommendations[0]["device_id"],
        },
    ).json()

    answers = client.get(
        f"/api/student-attempts/{attempt['id']}/answers", headers=teacher_headers
    )
    single = client.get(f"/api/attempt-answers/{answer['id']}", headers=teacher_headers)
    update = client.put(
        f"/api/attempt-answers/{answer['id']}",
        headers=teacher_headers,
        json={"answer_comment": "Правка преподавателя"},
    )

    assert answers.status_code == 200
    assert len(answers.json()) == 1
    assert single.status_code == 200
    assert single.json()["id"] == answer["id"]
    assert update.status_code == 403


def test_complete_attempt_forbidden_for_teacher(client, teacher_headers, student_headers, blade_part_id, part_parameter_id):
    task = create_task_with_requirement(
        client, teacher_headers, blade_part_id, part_parameter_id
    )
    attempt = _start_attempt(client, student_headers, task["id"])

    response = client.post(
        f"/api/student-attempts/{attempt['id']}/complete",
        headers=teacher_headers,
        json={},
    )

    assert response.status_code == 403
