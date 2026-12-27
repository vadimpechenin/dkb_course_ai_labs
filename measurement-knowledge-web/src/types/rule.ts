import type { Numeric } from "./common";

export interface RuleCondition {
  id: string;
  rule_id: string;
  field_name: string;
  operator: string;
  value: unknown;
  condition_group: number;
  description: string | null;
}

export interface RuleRecommendation {
  id: string;
  rule_id: string;
  device_id: string;
  recommendation_rank: number;
  recommendation_type: string;
  confidence_score: Numeric | null;
  explanation: string | null;
  is_active: boolean;
}

export interface KnowledgeRule {
  id: string;
  code: string;
  name: string;
  description: string | null;
  priority: number;
  match_mode: string;
  rule_type: string | null;
  is_active: boolean;
  source_id: string | null;
}

export interface KnowledgeRuleDetail extends KnowledgeRule {
  conditions: RuleCondition[];
  recommendations: RuleRecommendation[];
}
