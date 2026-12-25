from app.db.core.base import *


class DeviceCapability(Base):
    __tablename__ = "device_capabilities"

    id = Column(String(50), primary_key=True, autoincrement=False)

    device_id = Column(
        String(50),
        ForeignKey("measuring_devices.id", ondelete="CASCADE"),
        nullable=False
    )

    parameter_type_id = Column(
        String(50),
        ForeignKey("parameter_types.id", ondelete="RESTRICT"),
        nullable=False
    )

    min_value = Column(Numeric(15, 6))
    max_value = Column(Numeric(15, 6))
    resolution = Column(Numeric(15, 8))
    measurement_error = Column(Numeric(15, 8))

    suitable_for_complex_surface = Column(Boolean, default=False, nullable=False)
    suitable_for_full_surface = Column(Boolean, default=False, nullable=False)
    requires_fixture = Column(Boolean, default=False, nullable=False)

    notes = Column(Text)
