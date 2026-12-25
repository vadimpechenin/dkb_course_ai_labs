"""Регистрация всех моделей в Base.metadata."""
from app.db.models.attempt_answer import AttemptAnswer
from app.db.models.attempt_recommendation import AttemptRecommendation
from app.db.models.data_source import DataSource
from app.db.models.device_capability import DeviceCapability
from app.db.models.device_category import DeviceCategory
from app.db.models.knowledge_rule import KnowledgeRule
from app.db.models.lab_task import LabTask
from app.db.models.measurement_method import MeasurementMethod
from app.db.models.measuring_device import MeasuringDevice
from app.db.models.parameter_type import ParameterType
from app.db.models.part import Part
from app.db.models.part_parameter import PartParameter
from app.db.models.part_type import PartType
from app.db.models.rule_condition import RuleCondition
from app.db.models.rule_recommendation import RuleRecommendation
from app.db.models.student_attempt import StudentAttempt
from app.db.models.task_requirement import TaskRequirement
from app.db.models.unit import Unit
from app.db.models.user import User

__all__ = [
    "AttemptAnswer",
    "AttemptRecommendation",
    "DataSource",
    "DeviceCapability",
    "DeviceCategory",
    "KnowledgeRule",
    "LabTask",
    "MeasurementMethod",
    "MeasuringDevice",
    "ParameterType",
    "Part",
    "PartParameter",
    "PartType",
    "RuleCondition",
    "RuleRecommendation",
    "StudentAttempt",
    "TaskRequirement",
    "Unit",
    "User",
]
