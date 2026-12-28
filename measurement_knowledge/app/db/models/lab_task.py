from app.db.core.base import *


class LabTask(Base):
    __tablename__ = "lab_tasks"

    id = Column(String(50), primary_key=True, autoincrement=False)
    code = Column(String(50), unique=True, nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    difficulty = Column(String(30))

    part_id = Column(
        String(50),
        ForeignKey("parts.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    is_active = Column(Boolean, default=True, nullable=False)