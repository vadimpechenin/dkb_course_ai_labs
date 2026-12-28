"""Сборка всех роутеров API."""
from fastapi import APIRouter

from app.api import (
    attempt_answers,
    auth,
    data_sources,
    devices,
    lab_tasks,
    methods,
    parameters,
    parts,
    recommendations,
    reference_data,
    rules,
    student_attempts,
    task_requirements,
    users,
)

api_router = APIRouter()

api_router.include_router(parts.router)
api_router.include_router(parameters.router)
api_router.include_router(devices.router)
api_router.include_router(methods.router)
api_router.include_router(data_sources.router)
api_router.include_router(rules.router)
api_router.include_router(recommendations.router)
api_router.include_router(reference_data.router)

# Учебный модуль
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(lab_tasks.router)
api_router.include_router(task_requirements.router)
api_router.include_router(student_attempts.router)
api_router.include_router(attempt_answers.router)
