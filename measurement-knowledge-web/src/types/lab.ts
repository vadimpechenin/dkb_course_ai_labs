import type { Numeric } from "./common";
import type { MeasurementContext } from "./recommendation";

export interface LabTask {
  id: string;
  code: string;
  name: string;
  description: string | null;
  difficulty: string | null;
  part_id: string;
  is_active: boolean;
}

export interface LabTaskCreate {
  code: string;
  name: string;
  description?: string | null;
  difficulty?: string | null;
  part_id: string;
  is_active: boolean;
}

export type LabTaskUpdate = Partial<LabTaskCreate>;

export interface TaskRequirement {
  id: string;
  task_id: string;
  part_parameter_id: string;
  requirement_order: number;
  required: boolean;
  additional_condition: MeasurementContext | null;
  parameter_name: string | null;
  parameter_type_code: string | null;
}

export interface TaskRequirementCreate {
  part_parameter_id: string;
  requirement_order: number;
  required: boolean;
  additional_condition?: MeasurementContext | null;
}

export type TaskRequirementUpdate = Partial<TaskRequirementCreate>;

export type AttemptStatus = "IN_PROGRESS" | "COMPLETED";

export interface StudentAttempt {
  id: string;
  user_id: string;
  task_id: string;
  started_at: string;
  completed_at: string | null;
  status: AttemptStatus;
  score: Numeric | null;
  comments: string | null;
  username: string | null;
  task_code: string | null;
  task_name: string | null;
}

export interface StudentAttemptComplete {
  comments?: string | null;
}

export interface StudentAttemptReview {
  score?: Numeric | null;
  comments?: string | null;
}

export interface AttemptRecommendation {
  id: string;
  attempt_id: string;
  part_parameter_id: string;
  device_id: string;
  rule_id: string | null;
  recommendation_rank: number;
  explanation: string | null;
  created_at: string;
  parameter_name: string | null;
  device_code: string | null;
  device_name: string | null;
  rule_code: string | null;
}

export interface AttemptAnswer {
  id: string;
  attempt_id: string;
  part_parameter_id: string;
  selected_device_id: string;
  answer_comment: string | null;
  is_correct: boolean | null;
  score: Numeric | null;
  parameter_name: string | null;
  parameter_type_code: string | null;
  device_code: string | null;
  device_name: string | null;
}

export interface AttemptAnswerCreate {
  part_parameter_id: string;
  selected_device_id: string;
  answer_comment?: string | null;
}

export interface AttemptAnswerUpdate {
  selected_device_id?: string;
  answer_comment?: string | null;
}
