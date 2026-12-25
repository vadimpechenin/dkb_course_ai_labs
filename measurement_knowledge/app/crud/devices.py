"""Запросы к таблицам measuring_devices, device_categories и device_capabilities."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.device_capability import DeviceCapability
from app.db.models.device_category import DeviceCategory
from app.db.models.measuring_device import MeasuringDevice


def get_devices(
    db: Session,
    *,
    category_id: str | None = None,
    method_id: str | None = None,
    active_only: bool = True,
    skip: int = 0,
    limit: int = 100,
) -> list[MeasuringDevice]:
    stmt = select(MeasuringDevice).order_by(MeasuringDevice.name)
    if active_only:
        stmt = stmt.where(MeasuringDevice.is_active.is_(True))
    if category_id:
        stmt = stmt.where(MeasuringDevice.category_id == category_id)
    if method_id:
        stmt = stmt.where(MeasuringDevice.method_id == method_id)
    return list(db.scalars(stmt.offset(skip).limit(limit)))


def get_device(db: Session, device_id: str) -> MeasuringDevice | None:
    return db.get(MeasuringDevice, device_id)


def get_devices_by_ids(db: Session, ids: list[str]) -> list[MeasuringDevice]:
    if not ids:
        return []
    return list(db.scalars(select(MeasuringDevice).where(MeasuringDevice.id.in_(ids))))


def get_categories(db: Session, *, active_only: bool = True) -> list[DeviceCategory]:
    stmt = select(DeviceCategory).order_by(DeviceCategory.name)
    if active_only:
        stmt = stmt.where(DeviceCategory.is_active.is_(True))
    return list(db.scalars(stmt))


def get_capabilities(db: Session, device_id: str) -> list[DeviceCapability]:
    stmt = (
        select(DeviceCapability)
        .where(DeviceCapability.device_id == device_id)
        .order_by(DeviceCapability.parameter_type_id)
    )
    return list(db.scalars(stmt))


def get_capabilities_by_parameter_types(
    db: Session, parameter_type_ids: list[str]
) -> list[DeviceCapability]:
    if not parameter_type_ids:
        return []
    stmt = select(DeviceCapability).where(
        DeviceCapability.parameter_type_id.in_(parameter_type_ids)
    )
    return list(db.scalars(stmt))
