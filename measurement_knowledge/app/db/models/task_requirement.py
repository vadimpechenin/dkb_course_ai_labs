from app.db.core.base import *


class TaskRequirement(Base):
    __tablename__ = "task_requirements"

    id = Column(String(50), primary_key=True, autoincrement=False)

    task_id = Column(
        String(50),
        ForeignKey("lab_tasks.id", ondelete="CASCADE"),
        nullable=False
    )

    part_parameter_id = Column(
        String(50),
        ForeignKey("part_parameters.id", ondelete="RESTRICT"),
        nullable=False
    )

    requirement_order = Column(Integer, default=1, nullable=False)
    required = Column(Boolean, default=True, nullable=False)
    additional_condition = Column(JSONB)