import type {
  ExpertRecommendRequest,
  MeasurementContext,
} from "../types/recommendation";

export const isValidPartId = (partId: string | null | undefined): boolean =>
  typeof partId === "string" && partId.trim().length > 0;

export const hasSelectedParameters = (
  parameterIds: string[] | null | undefined
): boolean => Array.isArray(parameterIds) && parameterIds.length > 0;

export const isContextComplete = (context: MeasurementContext): boolean =>
  Boolean(context.accessibility) &&
  Boolean(context.inspection_stage) &&
  Boolean(context.measurement_scope) &&
  Boolean(context.device_error_check);

export const buildExpertRequest = (
  partId: string,
  parameterIds: string[],
  context: MeasurementContext,
  includeAlternatives: boolean
): ExpertRecommendRequest => ({
  part_id: partId,
  part_parameter_ids: parameterIds.length > 0 ? parameterIds : null,
  context,
  include_alternatives: includeAlternatives,
});

export const validateExpertRequest = (
  partId: string,
  parameterIds: string[]
): string | null => {
  if (!isValidPartId(partId)) {
    return "Выберите деталь для подбора средств измерений";
  }
  if (!hasSelectedParameters(parameterIds)) {
    return "Выберите хотя бы один контролируемый параметр";
  }
  return null;
};
