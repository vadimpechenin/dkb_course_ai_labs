import { api } from "./client";
import type { KnowledgeRuleDetail } from "../types/rule";

export const getRules = async (): Promise<KnowledgeRuleDetail[]> => {
  const response = await api.get<KnowledgeRuleDetail[]>("/rules");
  return response.data;
};

export const getRule = async (ruleId: string): Promise<KnowledgeRuleDetail> => {
  const response = await api.get<KnowledgeRuleDetail>(`/rules/${ruleId}`);
  return response.data;
};
