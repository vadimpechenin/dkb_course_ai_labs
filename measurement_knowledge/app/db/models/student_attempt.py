from app.db.core.base import *


class StudentAttempt(Base):
    __tablename__ = "student_attempts"

    id = Column(String(50), primary_key=True, autoincrement=False)

    user_id = Column(
        String(50),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    task_id = Column(
        String(50),
        ForeignKey("lab_tasks.id", ondelete="RESTRICT"),
        nullable=False
    )

    started_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    completed_at = Column(DateTime(timezone=True))

    status = Column(String(30), default="IN_PROGRESS", nullable=False)
    # IN_PROGRESS / COMPLETED

    score = Column(Numeric(5, 2))
    comments = Column(Text)