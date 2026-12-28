"""Ответы студентов: просмотр и изменение отдельного ответа."""
from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession, StudentUser
from app.schemas.attempt_answers import AttemptAnswerOut, AttemptAnswerUpdate
from app.services import attempt_answers as services_answers

router = APIRouter(prefix="/attempt-answers", tags=["attempt-answers"])


@router.get("/{answer_id}", response_model=AttemptAnswerOut)
def get_answer(answer_id: str, db: DbSession, user: CurrentUser):
    return services_answers.get_answer(db, user, answer_id)


@router.put("/{answer_id}", response_model=AttemptAnswerOut)
def update_answer(
    answer_id: str, payload: AttemptAnswerUpdate, db: DbSession, user: StudentUser
):
    return services_answers.update_answer(db, user, answer_id, payload)
