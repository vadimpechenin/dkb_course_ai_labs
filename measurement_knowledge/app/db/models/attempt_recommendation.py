from app.db.core.base import *


class AttemptRecommendation(Base):
    __tablename__ = "attempt_recommendations"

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

    device_id = Column(
        String(50),
        ForeignKey("measuring_devices.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    rule_id = Column(
        String(50),
        ForeignKey("knowledge_rules.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )

    recommendation_rank = Column(Integer, default=1, nullable=False)
    explanation = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    __table_args__ = (
        UniqueConstraint("attempt_id", "part_parameter_id", "device_id", name="uq_attempt_recommendations_attempt_parameter_device"),
    )