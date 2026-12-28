import type { Numeric } from "../types/common";
import type { PartParameter } from "../types/part";

export const toNumber = (value: Numeric | null | undefined): number | null => {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export const formatNumber = (
  value: Numeric | null | undefined,
  digits = 3
): string => {
  const parsed = toNumber(value);
  if (parsed === null) {
    return "—";
  }
  return parsed.toLocaleString("ru-RU", { maximumFractionDigits: digits });
};

export const formatDimension = (value: Numeric | null | undefined): string => {
  const parsed = toNumber(value);
  if (parsed === null) {
    return "—";
  }
  return `${formatNumber(parsed)} мм`;
};

export const formatTolerance = (parameter: PartParameter): string => {
  const plus = toNumber(parameter.tolerance_plus);
  const minus = toNumber(parameter.tolerance_minus);
  if (plus !== null || minus !== null) {
    const up = plus !== null ? `+${formatNumber(plus)}` : "+0";
    const down = minus !== null ? `${formatNumber(minus)}` : "0";
    return `${up} / ${down}`;
  }
  return formatNumber(parameter.tolerance_value);
};

export const formatBoolean = (value: boolean): string =>
  value ? "Да" : "Нет";

export const formatDateTime = (
  value: string | null | undefined
): string => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatScore = (value: Numeric | null | undefined): string => {
  const parsed = toNumber(value);
  if (parsed === null) {
    return "—";
  }
  const percent = parsed <= 1 ? parsed * 100 : parsed;
  return `${percent.toLocaleString("ru-RU", { maximumFractionDigits: 1 })} %`;
};

export const formatConditionValue = (value: unknown): string => {
  if (value === null || value === undefined) {
    return "—";
  }
  if (typeof value === "boolean") {
    return formatBoolean(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(", ");
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
};
