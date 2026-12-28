"""Запросы к таблице attempt_answers."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.attempt_answer import AttemptAnswer
from app.db.models.measuring_device import MeasuringDevice
from app.db.models.parameter_type import ParameterType
from app.db.models.part_parameter import PartParameter


def _detail(row) -> dict:
    answer, parameter_name, parameter_type_code, device_code, device_name = row
    return {
        "id": answer.id,
        "attempt_id": answer.attempt_id,
        "part_parameter_id": answer.part_parameter_id,
        "selected_device_id": answer.selected_device_id,
        "answer_comment": answer.answer_comment,
        "is_correct": answer.is_correct,
        "score": answer.score,
        "parameter_name": parameter_name,
        "parameter_type_code": parameter_type_code,
        "device_code": device_code,
        "device_name": device_name,
    }


def _detail_stmt():
    return (
        select(
            AttemptAnswer,
            PartParameter.parameter_name,
            ParameterType.code,
            MeasuringDevice.code,
            MeasuringDevice.name,
        )
        .join(PartParameter, PartParameter.id == AttemptAnswer.part_parameter_id)
        .join(ParameterType, ParameterType.id == PartParameter.parameter_type_id)
        .join(MeasuringDevice, MeasuringDevice.id == AttemptAnswer.selected_device_id)
    )


def get_answer_details(db: Session, attempt_id: str) -> list[dict]:
    stmt = _detail_stmt().where(AttemptAnswer.attempt_id == attempt_id)
    stmt = stmt.order_by(PartParameter.parameter_name)
    return [_detail(row) for row in db.execute(stmt).all()]


def get_answer_detail(db: Session, answer_id: str) -> dict | None:
    row = db.execute(_detail_stmt().where(AttemptAnswer.id == answer_id)).first()
    return _detail(row) if row else None


def get_answers(db: Session, attempt_id: str) -> list[AttemptAnswer]:
    stmt = select(AttemptAnswer).where(AttemptAnswer.attempt_id == attempt_id)
    return list(db.scalars(stmt))


def get_answer(db: Session, answer_id: str) -> AttemptAnswer | None:
    return db.get(AttemptAnswer, answer_id)


def get_answer_by_parameter(
    db: Session, attempt_id: str, part_parameter_id: str
) -> AttemptAnswer | None:
    return db.scalar(
        select(AttemptAnswer).where(
            AttemptAnswer.attempt_id == attempt_id,
            AttemptAnswer.part_parameter_id == part_parameter_id,
        )
    )
