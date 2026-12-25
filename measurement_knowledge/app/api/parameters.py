"""Параметры контроля: типы параметров."""
from fastapi import APIRouter

from app.api.deps import DbSession
from app.schemas.parameters import ParameterTypeOut
from app.services import parameters as services_parameters

router = APIRouter(prefix="/parameters", tags=["parameters"])


@router.get("/types", response_model=list[ParameterTypeOut])
def list_parameter_types(db: DbSession):
    return services_parameters.list_parameter_types(db)


@router.get("/types/{parameter_type_id}", response_model=ParameterTypeOut)
def get_parameter_type(parameter_type_id: str, db: DbSession):
    return services_parameters.get_parameter_type(db, parameter_type_id)
