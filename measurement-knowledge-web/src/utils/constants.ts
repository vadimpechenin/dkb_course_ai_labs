import type { MeasurementContext } from "../types/recommendation";

export const ROUTES = {
  dashboard: "/",
  expert: "/expert",
  parts: "/parts",
  devices: "/devices",
  knowledge: "/knowledge",
  login: "/login",
  labTasks: "/lab/tasks",
  labAttempts: "/lab/attempts",
  labStudents: "/lab/students",
  labUsers: "/lab/users",
} as const;

export const labTaskPath = (taskId: string) => `/lab/tasks/${taskId}`;
export const labAttemptPath = (attemptId: string) => `/lab/attempts/${attemptId}`;
export const labAttemptRunPath = (attemptId: string) =>
  `/lab/attempts/${attemptId}/run`;

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Администратор",
  TEACHER: "Преподаватель",
  STUDENT: "Студент",
};

export const DIFFICULTY_LABELS: Record<string, string> = {
  EASY: "Лёгкое",
  MEDIUM: "Среднее",
  HARD: "Сложное",
};

export const ATTEMPT_STATUS_LABELS: Record<string, string> = {
  IN_PROGRESS: "В процессе",
  COMPLETED: "Завершена",
};

export const PAGE_SIZE = 10;

export const DEFAULT_CONTEXT: MeasurementContext = {
  accessibility: "ACCESSIBLE",
  contact_allowed: true,
  contact_required: false,
  inspection_stage: "FINAL",
  measurement_scope: "FULL",
  multiple_features: false,
  rotation_available: false,
  device_error_check: "REQUIRED",
};

export const ACCESSIBILITY_OPTIONS = [
  { value: "ACCESSIBLE", label: "Доступен" },
  { value: "LIMITED", label: "Ограниченный доступ" },
  { value: "INACCESSIBLE", label: "Недоступен" },
];

export const INSPECTION_STAGE_OPTIONS = [
  { value: "FINAL", label: "Финальный контроль" },
  { value: "IN_PROCESS", label: "Операционный контроль" },
  { value: "INCOMING", label: "Входной контроль" },
];

export const MEASUREMENT_SCOPE_OPTIONS = [
  { value: "FULL", label: "Полный контроль" },
  { value: "PARTIAL", label: "Частичный контроль" },
  { value: "SINGLE", label: "Единичное измерение" },
];

export const DEVICE_ERROR_CHECK_OPTIONS = [
  { value: "REQUIRED", label: "Требуется проверка погрешности" },
  { value: "NOT_REQUIRED", label: "Проверка погрешности не требуется" },
];

export const CONTACT_TYPE_LABELS: Record<string, string> = {
  CONTACT: "Контактный",
  NON_CONTACT: "Бесконтактный",
};

export const RECOMMENDATION_TYPE_LABELS: Record<string, string> = {
  PRIMARY: "Основной вариант",
  ALTERNATIVE: "Альтернатива",
};

export const PRICE_CATEGORY_LABELS: Record<string, string> = {
  LOW: "Низкая",
  MEDIUM: "Средняя",
  HIGH: "Высокая",
};

export const FIELD_NAME_LABELS: Record<string, string> = {
  part_type_code: "Тип детали",
  part_size_class: "Класс размера детали",
  material: "Материал",
  length_mm: "Длина, мм",
  width_mm: "Ширина, мм",
  height_mm: "Высота, мм",
  mass_kg: "Масса, кг",
  parameter_code: "Код типа параметра",
  parameter_group: "Группа параметров",
  parameter_name: "Наименование параметра",
  nominal_value: "Номинал",
  tolerance_value: "Допуск",
  tolerance_abs_mm: "Допуск (абс.), мм",
  surface_type: "Тип поверхности",
  measurement_zone: "Зона измерения",
  unit_code: "Единица измерения",
  accessibility: "Доступность",
  contact_allowed: "Контактный контроль разрешён",
  contact_required: "Требуется контактный метод",
  inspection_stage: "Этап контроля",
  measurement_scope: "Объём контроля",
  multiple_features: "Несколько однотипных элементов",
  rotation_available: "Доступно вращение детали",
  datum_feature: "Базовая поверхность",
  device_error_check: "Проверка погрешности",
};

export const OPERATOR_LABELS: Record<string, string> = {
  EQ: "=",
  NE: "≠",
  GT: ">",
  GTE: "≥",
  LT: "<",
  LTE: "≤",
  IN: "входит в",
  NOT_IN: "не входит в",
  IS_TRUE: "истина",
  IS_FALSE: "ложь",
};

export const SOURCE_TYPE_LABELS: Record<string, string> = {
  GOST: "ГОСТ",
  BOOK: "Книга",
  ARTICLE: "Статья",
  STANDARD: "Стандарт",
  OTHER: "Прочее",
};
