"""Справочные данные: единицы измерения и типы деталей."""
from fastapi import APIRouter

from app.api.deps import DbSession
from app.schemas.parameters import UnitOut
from app.schemas.parts import PartTypeOut
from app.services import parameters as services_parameters
from app.services import parts as services_parts

router = APIRouter(tags=["reference"])


@router.get("/units", response_model=list[UnitOut])
def list_units(db: DbSession):
    return services_parameters.list_units(db)


@router.get("/part-types", response_model=list[PartTypeOut])
def list_part_types(db: DbSession):
    return services_parts.list_part_types(db)
