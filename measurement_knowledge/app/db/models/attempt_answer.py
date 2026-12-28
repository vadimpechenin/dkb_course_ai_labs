from app.db.core.base import *


class AttemptAnswer(Base):
    __tablename__ = "attempt_answers"

    id = Column(String(50), primary_key=True, autoincrement=False)

    attempt_id = Column(
        String(50),
        ForeignKey("student_attempts.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    part_parameter_id = Column(
        String(50),
        ForeignKey("part_parameters.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    selected_device_id = Column(
        String(50),
        ForeignKey("measuring_devices.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    answer_comment = Column(Text)
    is_correct = Column(Boolean)
    score = Column(Numeric(5, 2))

    __table_args__ = (
        UniqueConstraint("attempt_id", "part_parameter_id", name="uq_attempt_answers_attempt_parameter"),
    )