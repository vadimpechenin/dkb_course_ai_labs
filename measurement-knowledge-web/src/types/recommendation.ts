import type { Numeric } from "./common";

export type MeasurementContext = {
  accessibility?: string;
  contact_allowed?: boolean;
  contact_required?: boolean;
  inspection_stage?: string;
  measurement_scope?: string;
  multiple_features?: boolean;
  rotation_available?: boolean;
  datum_feature?: string;
  device_error_check?: string;
};

export interface ExpertRecommendRequest {
  part_id: string;
  part_parameter_ids: string[] | null;
  context: MeasurementContext;
  include_alternatives: boolean;
}

export interface MatchedRule {
  rule_id: string;
  rule_code: string;
  rule_name: string;
  priority: number;
}

export interface DeviceRecommendation {
  device_id: string;
  device_code: string;
  device_name: string;
  manufacturer: string | null;
  method_id: string | null;
  rule_id: string | null;
  rule_code: string | null;
  recommendation_rank: number;
  recommendation_type: string;
  confidence_score: Numeric | null;
  explanation: string | null;
  checks: string[];
}

export interface ParameterRecommendation {
  part_parameter_id: string;
  parameter_name: string;
  parameter_type_id: string;
  parameter_type_code: string | null;
  nominal_value: Numeric | null;
  tolerance_value: Numeric | null;
  unit_code: string | null;
  matched_rules: MatchedRule[];
  recommendations: DeviceRecommendation[];
}

export interface ExpertRecommendResponse {
  part_id: string;
  part_code: string;
  part_name: string;
  items: ParameterRecommendation[];
}
