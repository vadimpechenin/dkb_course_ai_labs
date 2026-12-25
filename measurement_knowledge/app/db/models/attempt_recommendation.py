from app.db.core.base import *


class AttemptRecommendation(Base):
    __tablename__ = "attempt_recommendations"

    id = Column(String(50), primary_key=True, autoincrement=False)

    attempt_id = Column(
        String(50),
        ForeignKey("student_attempts.id", ondelete="CASCADE"),
        nullable=False
    )

    part_parameter_id = Column(
        String(50),
        ForeignKey("part_parameters.id", ondelete="RESTRICT"),
        nullable=False
    )

    device_id = Column(
        String(50),
        ForeignKey("measuring_devices.id", ondelete="RESTRICT"),
        nullable=False
    )

    rule_id = Column(
        String(50),
        ForeignKey("knowledge_rules.id", ondelete="SET NULL"),
        nullable=True
    )

    recommendation_rank = Column(Integer, default=1, nullable=False)
    explanation = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)