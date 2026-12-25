from fastapi import APIRouter

from app.api.deps import DbSession
from app.schemas.data_sources import DataSourceOut
from app.services import data_sources as services

router = APIRouter(prefix="/data-sources", tags=["data-sources"])


@router.get("", response_model=list[DataSourceOut])
def list_data_sources(db: DbSession):
    return services.list_data_sources(db)


@router.get("/{source_id}", response_model=DataSourceOut)
def get_data_source(source_id: str, db: DbSession):
    return services.get_data_source(db, source_id)
