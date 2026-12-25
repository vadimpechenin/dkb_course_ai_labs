from types import SimpleNamespace

from app.services.expert_system import _check_condition, _rule_matches


def test_condition_numeric_comparison_uses_decimal_semantics():
    assert _check_condition("0.10", "LTE", 0.1)
    assert not _check_condition("0.11", "LTE", 0.1)


def test_condition_missing_value_never_matches_negative_comparison():
    assert not _check_condition(None, "NE", "CONTACT")
    assert not _check_condition(None, "NOT_IN", ["CONTACT"])


def test_rule_condition_groups_are_and_inside_or_between_groups():
    rule = SimpleNamespace(match_mode="OR")
    conditions = [
        SimpleNamespace(condition_group=1, field_name="part_type", operator="EQ", value="BLADE"),
        SimpleNamespace(condition_group=1, field_name="contact_allowed", operator="IS_TRUE", value=True),
        SimpleNamespace(condition_group=2, field_name="rotation_available", operator="IS_TRUE", value=True),
    ]
    assert _rule_matches(rule, conditions, {
        "part_type": "BLADE", "contact_allowed": False, "rotation_available": True
    })
    assert not _rule_matches(rule, conditions, {
        "part_type": "BLADE", "contact_allowed": False, "rotation_available": False
    })


def test_rule_and_mode_requires_every_group():
    rule = SimpleNamespace(match_mode="AND")
    conditions = [
        SimpleNamespace(condition_group=1, field_name="a", operator="EQ", value=1),
        SimpleNamespace(condition_group=2, field_name="b", operator="EQ", value=2),
    ]
    assert not _rule_matches(rule, conditions, {"a": 1, "b": 0})
    assert _rule_matches(rule, conditions, {"a": 1, "b": 2})


def test_rule_without_conditions_does_not_match():
    assert not _rule_matches(SimpleNamespace(match_mode="AND"), [], {})


def test_expert_request_rejects_client_override_of_database_facts():
    import pytest
    from pydantic import ValidationError
    from app.schemas.recommendations import ExpertRecommendRequest

    with pytest.raises(ValidationError):
        ExpertRecommendRequest(part_id="P1", context={"material": "TITANIUM"})


def test_expert_request_accepts_only_operation_context():
    from app.schemas.recommendations import ExpertRecommendRequest

    request = ExpertRecommendRequest(
        part_id="P1", context={"rotation_available": True, "contact_allowed": False}
    )
    assert request.context["rotation_available"] is True
