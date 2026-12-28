import type { MeasurementContext } from "../types/recommendation";
import {
  ACCESSIBILITY_OPTIONS,
  DEVICE_ERROR_CHECK_OPTIONS,
  FIELD_NAME_LABELS,
  INSPECTION_STAGE_OPTIONS,
  MEASUREMENT_SCOPE_OPTIONS,
} from "./constants";
import { formatConditionValue } from "./formatters";

const toValueMap = (options: { value: string; label: string }[]) =>
  Object.fromEntries(options.map((option) => [option.value, option.label]));

const VALUE_LABELS: Record<string, Record<string, string>> = {
  accessibility: toValueMap(ACCESSIBILITY_OPTIONS),
  inspection_stage: toValueMap(INSPECTION_STAGE_OPTIONS),
  measurement_scope: toValueMap(MEASUREMENT_SCOPE_OPTIONS),
  device_error_check: toValueMap(DEVICE_ERROR_CHECK_OPTIONS),
};

export const describeContext = (
  context: MeasurementContext | null | undefined
): string[] => {
  if (!context) {
    return [];
  }
  return Object.entries(context)
    .filter(([, value]) => value !== null && value !== undefined && value !== "")
    .map(([key, value]) => {
      const label = FIELD_NAME_LABELS[key] ?? key;
      const mapped =
        typeof value === "string" ? VALUE_LABELS[key]?.[value] : undefined;
      return `${label}: ${mapped ?? formatConditionValue(value)}`;
    });
};
