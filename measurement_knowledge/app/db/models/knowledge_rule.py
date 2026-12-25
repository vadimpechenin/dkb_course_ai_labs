from app.db.core.base import *

class KnowledgeRule(Base):
    __tablename__ = "knowledge_rules"

    id = Column(String(50), primary_key=True, autoincrement=False)
    code = Column(String(50), unique=True, nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text)

    priority = Column(Integer, default=100, nullable=False)

    match_mode = Column(String(20), default="AND", nullable=False)
    # AND / OR

    rule_type = Column(String(50))
    is_active = Column(Boolean, default=True, nullable=False)

    source_id = Column(
        String(50),
        ForeignKey("data_sources.id", ondelete="SET NULL"),
        nullable=True
    )