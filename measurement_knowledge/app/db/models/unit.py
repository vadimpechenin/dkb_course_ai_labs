from app.db.core.base import *


class Unit(Base):
    __tablename__ = "units"

    id = Column(String(50), primary_key=True, autoincrement=False)
    code = Column(String(20), unique=True, nullable=False)
    name = Column(String(50), nullable=False)
    symbol = Column(String(20), nullable=False)
