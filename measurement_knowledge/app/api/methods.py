"""Методы измерения."""
from fastapi import APIRouter

from app.api.deps import DbSession
from app.crud import methods as crud_methods
from app.schemas.methods import MeasurementMethodOut

router = APIRouter(prefix="/methods", tags=["methods"])


@router.get("", response_model=list[MeasurementMethodOut])
def list_methods(db: DbSession):
    return crud_methods.get_methods(db)
