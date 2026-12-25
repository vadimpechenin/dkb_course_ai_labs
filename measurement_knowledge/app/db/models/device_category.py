from app.db.core.base import *


class DeviceCategory(Base):
    __tablename__ = "device_categories"

    id = Column(String(50), primary_key=True, autoincrement=False)
    code = Column(String(50), unique=True, nullable=False)
    name = Column(String(150), nullable=False)
    description = Column(Text)

    parent_id = Column(
        String(50),
        ForeignKey("device_categories.id", ondelete="SET NULL"),
        nullable=True
    )

    is_active = Column(Boolean, default=True, nullable=False)
