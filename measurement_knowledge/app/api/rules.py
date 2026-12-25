"""База знаний: правила с условиями и рекомендациями."""
from fastapi import APIRouter

from app.api.deps import DbSession
from app.schemas.rules import KnowledgeRuleDetailOut
from app.services import rules as services_rules

router = APIRouter(prefix="/rules", tags=["rules"])


@router.get("", response_model=list[KnowledgeRuleDetailOut])
def list_rules(db: DbSession):
    return services_rules.list_rules(db)


@router.get("/{rule_id}", response_model=KnowledgeRuleDetailOut)
def get_rule(rule_id: str, db: DbSession):
    return services_rules.get_rule_detail(db, rule_id)
