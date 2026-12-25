from app.db.core.base import *


class MeasurementMethod(Base):
    __tablename__ = "measurement_methods"

    id = Column(String(50), primary_key=True, autoincrement=False)
    code = Column(String(50), unique=True, nullable=False)
    name = Column(String(150), nullable=False)
    description = Column(Text)

    contact_type = Column(String(30))
    # CONTACT / NON_CONTACT

    is_active = Column(Boolean, default=True, nullable=False)
