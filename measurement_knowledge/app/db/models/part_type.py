from app.db.core.base import *


class PartType(Base):
    __tablename__ = "part_types"

    id = Column(String(50), primary_key=True, autoincrement=False)
    code = Column(String(50), unique=True, nullable=False)
    name = Column(String(150), nullable=False)
    description = Column(Text)

    parent_id = Column(
        String(50),
        ForeignKey("part_types.id", ondelete="SET NULL"),
        nullable=True
    )

    is_active = Column(Boolean, default=True, nullable=False)
