"""Экспертный подбор средств измерения для детали и её параметров контроля.

Порядок работы:
1. для каждого параметра детали строится контекст проверки (деталь, параметр,
   тип параметра, единица измерения);
2. проверяются условия активных правил (knowledge_rules + rule_conditions);
3. по сработавшим правилам берутся rule_recommendations, а пригодность прибора
   проверяется по его характеристикам (device_capabilities).
"""
from decimal import Decimal, InvalidOperation

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.crud import devices as crud_devices
from app.crud import methods as crud_methods
from app.crud import parameters as crud_parameters
from app.crud import parts as crud_parts
from app.crud import rules as crud_rules
from app.db.models.device_capability import DeviceCapability
from app.db.models.knowledge_rule import KnowledgeRule
from app.db.models.part import Part
from app.db.models.part_parameter import PartParameter
from app.db.models.parameter_type import ParameterType
from app.db.models.rule_condition import RuleCondition
from app.db.models.rule_recommendation import RuleRecommendation
from app.db.models.unit import Unit
from app.schemas.recommendations import (
    DeviceRecommendationOut,
    ExpertRecommendRequest,
    ExpertRecommendResponse,
    MatchedRuleOut,
    ParameterRecommendationOut,
)


def _to_decimal(value: object) -> Decimal | None:
    if value is None or isinstance(value, bool):
        return None
    try:
        return Decimal(str(value))
    except (InvalidOperation, ValueError):
        return None


def _normalize(value: object) -> Decimal | str:
    number = _to_decimal(value)
    return number if number is not None else str(value).strip().lower()


def _resolve(context: dict, field_name: str) -> object:
    """Значение признака из контекста проверки (field_name — ключ контекста)."""
    return context.get(field_name)


def _as_bool(value: object) -> bool | None:
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        normalized = value.strip().lower()
        if normalized in {"true", "1", "yes"}:
            return True
        if normalized in {"false", "0", "no"}:
            return False
    if isinstance(value, int):
        return bool(value)
    return None


def _check_condition(actual: object, operator: str, expected: object) -> bool:
    """Проверка одного условия правила. Отсутствующие данные условие не выполняют."""
    operator = operator.upper()
    if operator == "IS_TRUE":
        return _as_bool(actual) is True
    if operator == "IS_FALSE":
        return _as_bool(actual) is False
    if actual is None:
        return False

    if operator in {"EQ", "NE"}:
        left, right = _normalize(actual), _normalize(expected)
        return left == right if operator == "EQ" else left != right
    if operator in {"IN", "NOT_IN"}:
        expected_values = expected if isinstance(expected, (list, tuple, set)) else [expected]
        found = any(_normalize(actual) == _normalize(item) for item in expected_values)
        return found if operator == "IN" else not found

    left, right = _to_decimal(actual), _to_decimal(expected)
    if left is None or right is None:
        return False
    if operator == "GT":
        return left > right
    if operator == "GTE":
        return left >= right
    if operator == "LT":
        return left < right
    if operator == "LTE":
        return left <= right
    return False


def _rule_matches(
    rule: KnowledgeRule, conditions: list[RuleCondition], context: dict
) -> bool:
    """Условия одной группы соединяются AND; группы — согласно match_mode.

    Это позволяет задавать выражения вида (A AND B) OR (C AND D), не
    теряя семантику condition_group. Правило без условий не срабатывает.
    """
    if not conditions:
        return False

    grouped: dict[int, list[RuleCondition]] = {}
    for condition in conditions:
        grouped.setdefault(condition.condition_group or 1, []).append(condition)

    group_results = []
    for group in grouped.values():
        group_results.append(all(
            _check_condition(
                _resolve(context, condition.field_name),
                condition.operator,
                condition.value,
            )
            for condition in group
        ))

    mode = (rule.match_mode or "AND").upper()
    if mode == "OR":
        return any(group_results)
    return all(group_results)


# Признаки контроля, которые не хранятся в БД: значения по умолчанию для типового случая.
# Запрос может перекрыть любой из них через ExpertRecommendRequest.context.
DEFAULT_CONTEXT: dict[str, object] = {
    "accessibility": "ACCESSIBLE",
    "contact_allowed": True,
    "contact_required": False,
    "inspection_stage": "FINAL",
    "measurement_scope": "FULL",
    "multiple_features": False,
    "rotation_available": False,
    "device_error_check": "REQUIRED",
}


def _build_context(
    part: Part,
    part_type_code: str | None,
    parameter: PartParameter,
    parameter_type: ParameterType | None,
    unit: Unit | None,
) -> dict:
    """Плоский контекст проверки условий правила (ключи = field_name из rule_conditions)."""
    return {
        "part_id": part.id,
        "part_code": part.code,
        "part_name": part.name,
        "part_type_code": part_type_code,
        "part_size_class": _part_size_class(part),
        "material": part.material,
        "length_mm": part.length_mm,
        "width_mm": part.width_mm,
        "height_mm": part.height_mm,
        "mass_kg": part.mass_kg,
        "parameter_id": parameter.id,
        "parameter_code": parameter_type.code if parameter_type else None,
        "parameter_group": (
            parameter_type.parameter_group if parameter_type else None
        ),
        "parameter_name": parameter.parameter_name,
        "nominal_value": parameter.nominal_value,
        "tolerance_value": parameter.tolerance_value,
        "tolerance_abs_mm": _tolerance_abs(parameter),
        "surface_type": parameter.surface_type,
        "measurement_zone": parameter.measurement_zone,
        "unit_code": unit.code if unit else None,
    }


def _tolerance_abs(parameter: PartParameter) -> Decimal | None:
    """Наибольшее абсолютное отклонение, используемое для грубой проверки точности."""
    values = [
        abs(number)
        for number in (
            _to_decimal(parameter.tolerance_value),
            _to_decimal(parameter.tolerance_plus),
            _to_decimal(parameter.tolerance_minus),
        )
        if number is not None
    ]
    return max(values) if values else None


def _part_size_class(part: Part) -> str | None:
    """Класс размера детали по наибольшему габариту (в БД не хранится)."""
    dimensions = [
        number
        for number in (
            _to_decimal(part.length_mm),
            _to_decimal(part.width_mm),
            _to_decimal(part.height_mm),
        )
        if number is not None
    ]
    if not dimensions:
        return None
    largest = max(dimensions)
    if largest < 100:
        return "SMALL"
    if largest < 250:
        return "MEDIUM"
    return "LARGE"


def _find_capability(
    capabilities: list[DeviceCapability], parameter_type_id: str
) -> DeviceCapability | None:
    for capability in capabilities:
        if capability.parameter_type_id == parameter_type_id:
            return capability
    return None


def _check_device(
    device,
    capability: DeviceCapability | None,
    parameter: PartParameter,
    *,
    check_error: bool,
    unit_code: str | None = None,
    context: dict | None = None,
) -> tuple[bool, list[str]]:
    """Пригодность прибора для параметра по его характеристике."""
    if not device.is_active:
        return False, ["прибор неактивен"]
    if capability is None:
        return False, ["нет характеристики прибора для этого типа параметра"]

    checks = ["характеристика для типа параметра найдена"]
    nominal = _to_decimal(parameter.nominal_value)
    # Диапазон и погрешность берём из характеристики, при пустых полях — с прибора целиком
    capability_low = _to_decimal(capability.min_value)
    capability_high = _to_decimal(capability.max_value)
    unit = (unit_code or "").upper()
    to_mm = {"MM": Decimal("1"), "UM": Decimal("0.001"), "M": Decimal("1000")}
    if nominal is not None and (capability_low is not None or capability_high is not None):
        # Диапазон device_capabilities задан в единице соответствующего типа параметра.
        if capability_low is not None and nominal < capability_low:
            return False, checks + [f"номинал {nominal} ниже границы характеристики {capability_low}"]
        if capability_high is not None and nominal > capability_high:
            return False, checks + [f"номинал {nominal} выше границы характеристики {capability_high}"]
        checks.append("номинал входит в диапазон характеристики")
    elif nominal is not None and unit in to_mm:
        # Общий диапазон прибора min_size_mm/max_size_mm хранится в миллиметрах.
        nominal_mm = nominal * to_mm[unit]
        low = _to_decimal(device.min_size_mm)
        high = _to_decimal(device.max_size_mm)
        if low is not None and nominal_mm < low:
            return False, checks + [f"номинал {nominal_mm} мм ниже нижней границы {low} мм"]
        if high is not None and nominal_mm > high:
            return False, checks + [f"номинал {nominal_mm} мм выше верхней границы {high} мм"]
        checks.append("номинал входит в диапазон прибора")

    # Для обязательного метрологического фильтра отсутствие данных о погрешности
    # не считается подтверждением пригодности.
    tolerance = _tolerance_abs(parameter)
    error = _to_decimal(capability.measurement_error)
    if error is None and unit in to_mm:
        error = _to_decimal(device.measurement_error_mm)
        if error is not None:
            error /= to_mm[unit]
    if check_error and tolerance is not None and tolerance > 0:
        if error is None:
            return False, checks + ["погрешность прибора не задана — пригодность не подтверждена"]
        allowed_error = tolerance / 3
        if error > allowed_error:
            return False, checks + [
                f"погрешность {error} больше 1/3 допуска ({allowed_error})"
            ]
        checks.append(f"погрешность {error} укладывается в 1/3 допуска")

    context = context or {}
    contact_type = (device.contact_type or "").upper()
    if contact_type == "CONTACT" and _as_bool(context.get("contact_allowed")) is False:
        return False, checks + ["контактный контроль запрещён условиями операции"]
    if contact_type == "NON_CONTACT" and _as_bool(context.get("contact_required")) is True:
        return False, checks + ["условиями операции требуется контактный метод"]

    if capability.requires_fixture:
        checks.append("требуется оснастка")
    return True, checks


def _candidate_sort_key(
    candidate: tuple[KnowledgeRule, RuleRecommendation, object, list[str]]
) -> tuple:
    rule, recommendation, device, _ = candidate
    confidence = _to_decimal(recommendation.confidence_score) or Decimal(0)
    return (
        recommendation.recommendation_type != "PRIMARY",
        rule.priority,
        recommendation.recommendation_rank,
        -confidence,
        device.code,
    )


def recommend(db: Session, payload: ExpertRecommendRequest) -> ExpertRecommendResponse:
    part = crud_parts.get_part(db, payload.part_id)
    if part is None or not part.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Активная деталь {payload.part_id} не найдена",
        )

    parameters = crud_parameters.get_part_parameters(db, part.id)
    if payload.part_parameter_ids is not None:
        known_ids = {parameter.id for parameter in parameters}
        unknown_ids = [
            parameter_id
            for parameter_id in payload.part_parameter_ids
            if parameter_id not in known_ids
        ]
        if unknown_ids:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    f"У детали {part.id} нет параметров: {', '.join(unknown_ids)}"
                ),
            )
        requested_ids = set(payload.part_parameter_ids)
        parameters = [
            parameter for parameter in parameters if parameter.id in requested_ids
        ]

    parameter_types = {
        parameter_type.id: parameter_type
        for parameter_type in crud_parameters.get_parameter_types(db, active_only=False)
    }
    units = {unit.id: unit for unit in crud_parameters.get_units(db)}
    part_types = {
        part_type.id: part_type.code
        for part_type in crud_parts.get_part_types(db, active_only=False)
    }

    rules = crud_rules.get_rules(db)
    rule_ids = [rule.id for rule in rules]

    conditions_by_rule: dict[str, list[RuleCondition]] = {}
    for condition in crud_rules.get_conditions(db, rule_ids):
        conditions_by_rule.setdefault(condition.rule_id, []).append(condition)

    recommendations_by_rule: dict[str, list[RuleRecommendation]] = {}
    recommendations = crud_rules.get_rule_recommendations(db, rule_ids)
    for recommendation in recommendations:
        recommendations_by_rule.setdefault(recommendation.rule_id, []).append(
            recommendation
        )

    devices = {
        device.id: device
        for device in crud_devices.get_devices_by_ids(
            db, sorted({recommendation.device_id for recommendation in recommendations})
        )
    }
    active_method_ids = {method.id for method in crud_methods.get_methods(db)}
    active_category_ids = {category.id for category in crud_devices.get_categories(db)}
    capabilities_by_device = {
        device_id: crud_devices.get_capabilities(db, device_id)
        for device_id in devices
    }

    items: list[ParameterRecommendationOut] = []
    for parameter in parameters:
        parameter_type = parameter_types.get(parameter.parameter_type_id)
        unit = units.get(parameter.unit_id)
        context = {
            **DEFAULT_CONTEXT,
            **_build_context(
                part,
                part_types.get(part.part_type_id),
                parameter,
                parameter_type,
                unit,
            ),
            # Признаки контроля из запроса (accessibility, contact_allowed и т.п.)
            **payload.context,
        }
        error_check_required = (
            str(context.get("device_error_check", "")).upper() == "REQUIRED"
        )

        matched_rules = sorted(
            (
                rule
                for rule in rules
                if _rule_matches(rule, conditions_by_rule.get(rule.id, []), context)
            ),
            key=lambda rule: (rule.priority, rule.code),
        )

        candidates = []
        for rule in matched_rules:
            for recommendation in recommendations_by_rule.get(rule.id, []):
                if (
                    not payload.include_alternatives
                    and recommendation.recommendation_type == "ALTERNATIVE"
                ):
                    continue
                device = devices.get(recommendation.device_id)
                if (
                    device is None
                    or device.method_id not in active_method_ids
                    or device.category_id not in active_category_ids
                ):
                    continue
                capability = _find_capability(
                    capabilities_by_device.get(device.id, []),
                    parameter.parameter_type_id,
                )
                suitable, checks = _check_device(
                    device,
                    capability,
                    parameter,
                    check_error=error_check_required,
                    unit_code=unit.code if unit else None,
                    context=context,
                )
                if suitable:
                    candidates.append((rule, recommendation, device, checks))

        candidates.sort(key=_candidate_sort_key)

        device_recommendations: list[DeviceRecommendationOut] = []
        used_device_ids: set[str] = set()
        for rule, recommendation, device, checks in candidates:
            if device.id in used_device_ids:
                continue
            used_device_ids.add(device.id)
            device_recommendations.append(
                DeviceRecommendationOut(
                    device_id=device.id,
                    device_code=device.code,
                    device_name=device.name,
                    manufacturer=device.manufacturer,
                    method_id=device.method_id,
                    rule_id=rule.id,
                    rule_code=rule.code,
                    recommendation_rank=len(used_device_ids),
                    recommendation_type=recommendation.recommendation_type,
                    confidence_score=recommendation.confidence_score,
                    explanation=recommendation.explanation,
                    checks=checks,
                )
            )

        items.append(
            ParameterRecommendationOut(
                part_parameter_id=parameter.id,
                parameter_name=parameter.parameter_name,
                parameter_type_id=parameter.parameter_type_id,
                parameter_type_code=(
                    parameter_type.code if parameter_type else None
                ),
                nominal_value=parameter.nominal_value,
                tolerance_value=parameter.tolerance_value,
                unit_code=unit.code if unit else None,
                matched_rules=[
                    MatchedRuleOut(
                        rule_id=rule.id,
                        rule_code=rule.code,
                        rule_name=rule.name,
                        priority=rule.priority,
                    )
                    for rule in matched_rules
                ],
                recommendations=device_recommendations,
            )
        )

    return ExpertRecommendResponse(
        part_id=part.id,
        part_code=part.code,
        part_name=part.name,
        items=items,
    )
