from app.db.core.base import *


class MeasuringDevice(Base):
    __tablename__ = "measuring_devices"

    id = Column(String(50), primary_key=True, autoincrement=False)

    category_id = Column(
        String(50),
        ForeignKey("device_categories.id", ondelete="RESTRICT"),
        nullable=False
    )

    method_id = Column(
        String(50),
        ForeignKey("measurement_methods.id", ondelete="RESTRICT"),
        nullable=False
    )

    code = Column(String(100), unique=True, nullable=False)
    name = Column(String(200), nullable=False)
    manufacturer = Column(String(150))
    model = Column(String(150))
    description = Column(Text)
    measurement_principle = Column(Text)

    contact_type = Column(String(30))
    # CONTACT / NON_CONTACT

    min_size_mm = Column(Numeric(12, 4))
    max_size_mm = Column(Numeric(12, 4))
    resolution_mm = Column(Numeric(15, 8))
    measurement_error_mm = Column(Numeric(15, 8))

    price_category = Column(String(30))
    description_image = Column(Text)

    is_active = Column(Boolean, default=True, nullable=False)

