"""Требования к лабораторным заданиям."""
from fastapi import APIRouter, status

from app.api.deps import CurrentUser, DbSession, StaffUser
from app.schemas.task_requirements import (
    TaskRequirementCreate,
    TaskRequirementOut,
    TaskRequirementUpdate,
)
from app.services import task_requirements as services_requirements

router = APIRouter(tags=["task-requirements"])


@router.get(
    "/lab-tasks/{task_id}/requirements", response_model=list[TaskRequirementOut]
)
def list_requirements(task_id: str, db: DbSession, _: CurrentUser):
    return services_requirements.list_requirements(db, task_id)


@router.post(
    "/lab-tasks/{task_id}/requirements",
    response_model=TaskRequirementOut,
    status_code=status.HTTP_201_CREATED,
)
def create_requirement(
    task_id: str, payload: TaskRequirementCreate, db: DbSession, _: StaffUser
):
    return services_requirements.create_requirement(db, task_id, payload)


@router.put("/task-requirements/{requirement_id}", response_model=TaskRequirementOut)
def update_requirement(
    requirement_id: str, payload: TaskRequirementUpdate, db: DbSession, _: StaffUser
):
    return services_requirements.update_requirement(db, requirement_id, payload)


@router.delete(
    "/task-requirements/{requirement_id}", status_code=status.HTTP_204_NO_CONTENT
)
def delete_requirement(requirement_id: str, db: DbSession, _: StaffUser):
    services_requirements.delete_requirement(db, requirement_id)
