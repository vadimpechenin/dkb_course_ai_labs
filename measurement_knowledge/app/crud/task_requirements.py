"""Запросы к таблице task_requirements."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.parameter_type import ParameterType
from app.db.models.part_parameter import PartParameter
from app.db.models.task_requirement import TaskRequirement


def _detail(row) -> dict:
    requirement, parameter_name, parameter_type_code = row
    return {
        "id": requirement.id,
        "task_id": requirement.task_id,
        "part_parameter_id": requirement.part_parameter_id,
        "requirement_order": requirement.requirement_order,
        "required": requirement.required,
        "additional_condition": requirement.additional_condition,
        "parameter_name": parameter_name,
        "parameter_type_code": parameter_type_code,
    }


def _detail_stmt():
    return (
        select(
            TaskRequirement,
            PartParameter.parameter_name,
            ParameterType.code,
        )
        .join(PartParameter, PartParameter.id == TaskRequirement.part_parameter_id)
        .join(ParameterType, ParameterType.id == PartParameter.parameter_type_id)
    )


def get_requirement_details(db: Session, task_id: str) -> list[dict]:
    stmt = (
        _detail_stmt()
        .where(TaskRequirement.task_id == task_id)
        .order_by(TaskRequirement.requirement_order)
    )
    return [_detail(row) for row in db.execute(stmt).all()]


def get_requirement_detail(db: Session, requirement_id: str) -> dict | None:
    row = db.execute(
        _detail_stmt().where(TaskRequirement.id == requirement_id)
    ).first()
    return _detail(row) if row else None



def get_requirements(db: Session, task_id: str) -> list[TaskRequirement]:
    stmt = (
        select(TaskRequirement)
        .where(TaskRequirement.task_id == task_id)
        .order_by(TaskRequirement.requirement_order)
    )
    return list(db.scalars(stmt))


def get_requirement(db: Session, requirement_id: str) -> TaskRequirement | None:
    return db.get(TaskRequirement, requirement_id)


def get_by_task_and_parameter(
    db: Session, task_id: str, part_parameter_id: str
) -> TaskRequirement | None:
    return db.scalar(
        select(TaskRequirement).where(
            TaskRequirement.task_id == task_id,
            TaskRequirement.part_parameter_id == part_parameter_id,
        )
    )


def get_by_task_and_order(
    db: Session, task_id: str, requirement_order: int
) -> TaskRequirement | None:
    return db.scalar(
        select(TaskRequirement).where(
            TaskRequirement.task_id == task_id,
            TaskRequirement.requirement_order == requirement_order,
        )
    )
