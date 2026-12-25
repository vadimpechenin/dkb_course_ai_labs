"""Сервис средств измерения: приборы, категории и характеристики."""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.crud import devices as crud_devices
from app.db.models.device_capability import DeviceCapability
from app.db.models.device_category import DeviceCategory
from app.db.models.measuring_device import MeasuringDevice


def list_devices(
    db: Session,
    *,
    category_id: str | None = None,
    method_id: str | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[MeasuringDevice]:
    return crud_devices.get_devices(
        db, category_id=category_id, method_id=method_id, skip=skip, limit=limit
    )


def get_device(db: Session, device_id: str) -> MeasuringDevice:
    device = crud_devices.get_device(db, device_id)
    if device is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Средство измерения {device_id} не найдено",
        )
    return device


def list_device_capabilities(db: Session, device_id: str) -> list[DeviceCapability]:
    get_device(db, device_id)
    return crud_devices.get_capabilities(db, device_id)


def list_categories(db: Session) -> list[DeviceCategory]:
    return crud_devices.get_categories(db)
