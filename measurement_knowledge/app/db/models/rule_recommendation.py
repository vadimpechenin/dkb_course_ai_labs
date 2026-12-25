from app.db.core.base import *


class RuleRecommendation(Base):
    __tablename__ = "rule_recommendations"

    id = Column(String(50), primary_key=True, autoincrement=False)

    rule_id = Column(
        String(50),
        ForeignKey("knowledge_rules.id", ondelete="CASCADE"),
        nullable=False
    )

    device_id = Column(
        String(50),
        ForeignKey("measuring_devices.id", ondelete="RESTRICT"),
        nullable=False
    )

    recommendation_rank = Column(Integer, default=1, nullable=False)

    recommendation_type = Column(String(30), default="PRIMARY", nullable=False)
    # PRIMARY / ALTERNATIVE

    confidence_score = Column(Numeric(5, 2))
    explanation = Column(Text)
    is_active = Column(Boolean, default=True, nullable=False)