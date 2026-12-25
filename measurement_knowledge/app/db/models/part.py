from app.db.core.base import *


class Part(Base):
    __tablename__ = "parts"

    id = Column(String(50), primary_key=True, autoincrement=False)

    part_type_id = Column(
        String(50),
        ForeignKey("part_types.id", ondelete="RESTRICT"),
        nullable=False
    )

    code = Column(String(100), unique=True, nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    material = Column(String(150))

    length_mm = Column(Numeric(12, 3))
    width_mm = Column(Numeric(12, 3))
    height_mm = Column(Numeric(12, 3))
    mass_kg = Column(Numeric(12, 4))

    geometry_description = Column(Text)
    image_path = Column(Text)

    is_active = Column(Boolean, default=True, nullable=False)

