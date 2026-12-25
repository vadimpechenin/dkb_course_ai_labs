from app.db.core.base import *


class PartParameter(Base):
    __tablename__ = "part_parameters"

    id = Column(String(50), primary_key=True, autoincrement=False)

    part_id = Column(
        String(50),
        ForeignKey("parts.id", ondelete="CASCADE"),
        nullable=False
    )

    parameter_type_id = Column(
        String(50),
        ForeignKey("parameter_types.id", ondelete="RESTRICT"),
        nullable=False
    )

    parameter_name = Column(String(150), nullable=False)

    nominal_value = Column(Numeric(15, 6))
    tolerance_plus = Column(Numeric(15, 6))
    tolerance_minus = Column(Numeric(15, 6))
    tolerance_value = Column(Numeric(15, 6))

    unit_id = Column(
        String(50),
        ForeignKey("units.id", ondelete="RESTRICT"),
        nullable=False
    )

    surface_type = Column(String(100))
    measurement_zone = Column(Text)
    description = Column(Text)
