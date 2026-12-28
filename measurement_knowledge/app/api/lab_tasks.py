"""Лабораторные задания учебного модуля."""
from fastapi import APIRouter, Query, status

from app.api.deps import CurrentUser, DbSession, StaffUser
from app.schemas.lab_tasks import LabTaskCreate, LabTaskOut, LabTaskUpdate
from app.services import lab_tasks as services_lab_tasks

router = APIRouter(prefix="/lab-tasks", tags=["lab-tasks"])


@router.get("", response_model=list[LabTaskOut])
def list_lab_tasks(
    db: DbSession,
    user: CurrentUser,
    is_active: bool | None = None,
    difficulty: str | None = None,
    part_id: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
):
    return services_lab_tasks.list_lab_tasks(
        db,
        user,
        is_active=is_active,
        difficulty=difficulty,
        part_id=part_id,
        skip=skip,
        limit=limit,
    )


@router.get("/{task_id}", response_model=LabTaskOut)
def get_lab_task(task_id: str, db: DbSession, user: CurrentUser):
    return services_lab_tasks.get_lab_task(db, task_id)


@router.post("", response_model=LabTaskOut, status_code=status.HTTP_201_CREATED)
def create_lab_task(payload: LabTaskCreate, db: DbSession, _: StaffUser):
    return services_lab_tasks.create_lab_task(db, payload)


@router.put("/{task_id}", response_model=LabTaskOut)
def update_lab_task(
    task_id: str, payload: LabTaskUpdate, db: DbSession, _: StaffUser
):
    return services_lab_tasks.update_lab_task(db, task_id, payload)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_lab_task(task_id: str, db: DbSession, _: StaffUser):
    services_lab_tasks.delete_lab_task(db, task_id)
