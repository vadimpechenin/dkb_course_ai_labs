from app.db.core.base import *


class ParameterType(Base):
    __tablename__ = "parameter_types"

    id = Column(String(50), primary_key=True, autoincrement=False)
    code = Column(String(100), unique=True, nullable=False)
    name = Column(String(150), nullable=False)
    description = Column(Text)

    unit_id = Column(
        String(50),
        ForeignKey("units.id", ondelete="RESTRICT"),
        nullable=False
    )

    parameter_group = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

