"""Рекомендации базы знаний и экспертный подбор средств измерения."""
from fastapi import APIRouter, Query

from app.api.deps import DbSession
from app.schemas.recommendations import (
    ExpertRecommendRequest,
    ExpertRecommendResponse,
    RecommendationOut,
)
from app.services import expert_system
from app.services import rules as services_rules

router = APIRouter(tags=["recommendations"])


@router.get("/recommendations", response_model=list[RecommendationOut])
def list_recommendations(
    db: DbSession,
    rule_id: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
):
    return services_rules.list_recommendations(
        db, rule_id=rule_id, skip=skip, limit=limit
    )


@router.post("/expert/recommend", response_model=ExpertRecommendResponse)
def expert_recommend(payload: ExpertRecommendRequest, db: DbSession):
    return expert_system.recommend(db, payload)
