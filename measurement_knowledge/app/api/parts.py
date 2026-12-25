"""Детали: список, карточка, параметры детали."""
from fastapi import APIRouter, Query

from app.api.deps import DbSession
from app.schemas.parameters import PartParameterOut
from app.schemas.parts import PartOut
from app.services import parts as services_parts

router = APIRouter(prefix="/parts", tags=["parts"])


@router.get("", response_model=list[PartOut])
def list_parts(
    db: DbSession,
    part_type_id: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
):
    return services_parts.list_parts(
        db, part_type_id=part_type_id, skip=skip, limit=limit
    )


@router.get("/{part_id}", response_model=PartOut)
def get_part(part_id: str, db: DbSession):
    return services_parts.get_part(db, part_id)


@router.get("/{part_id}/parameters", response_model=list[PartParameterOut])
def list_part_parameters(part_id: str, db: DbSession):
    return services_parts.list_part_parameters(db, part_id)
