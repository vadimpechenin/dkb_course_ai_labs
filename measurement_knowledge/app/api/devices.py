"""Средства измерения: приборы, категории, характеристики."""
from fastapi import APIRouter, Query

from app.api.deps import DbSession
from app.schemas.devices import (
    DeviceCapabilityOut,
    DeviceCategoryOut,
    DeviceDetailOut,
    MeasuringDeviceOut,
)
from app.services import devices as services_devices

router = APIRouter(prefix="/devices", tags=["devices"])


@router.get("", response_model=list[MeasuringDeviceOut])
def list_devices(
    db: DbSession,
    category_id: str | None = None,
    method_id: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
):
    return services_devices.list_devices(
        db,
        category_id=category_id,
        method_id=method_id,
        skip=skip,
        limit=limit,
    )


@router.get("/categories", response_model=list[DeviceCategoryOut])
def list_categories(db: DbSession):
    return services_devices.list_categories(db)


@router.get("/{device_id}", response_model=DeviceDetailOut)
def get_device(device_id: str, db: DbSession):
    device = services_devices.get_device(db, device_id)
    capabilities = services_devices.list_device_capabilities(db, device_id)
    return DeviceDetailOut.model_validate(device).model_copy(
        update={"capabilities": capabilities}
    )


@router.get("/{device_id}/capabilities", response_model=list[DeviceCapabilityOut])
def list_device_capabilities(device_id: str, db: DbSession):
    return services_devices.list_device_capabilities(db, device_id)
