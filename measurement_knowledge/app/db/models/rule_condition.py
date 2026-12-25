from app.db.core.base import *


class RuleCondition(Base):
    __tablename__ = "rule_conditions"

    id = Column(String(50), primary_key=True, autoincrement=False)

    rule_id = Column(
        String(50),
        ForeignKey("knowledge_rules.id", ondelete="CASCADE"),
        nullable=False
    )

    field_name = Column(String(100), nullable=False)

    operator = Column(String(20), nullable=False)
    # EQ / NE / GT / GTE / LT / LTE / IN / NOT_IN / IS_TRUE / IS_FALSE

    value = Column(JSONB, nullable=False)
    condition_group = Column(Integer, default=1, nullable=False)
    description = Column(Text)