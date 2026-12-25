"""Сборка всех роутеров API."""
from fastapi import APIRouter

from app.api import (
    devices,
    data_sources,
    methods,
    parameters,
    parts,
    recommendations,
    reference_data,
    rules,
)

api_router = APIRouter()

api_router.include_router(parts.router)
api_router.include_router(parameters.router)
api_router.include_router(devices.router)
api_router.include_router(methods.router)
api_router.include_router(data_sources.router)
api_router.include_router(rules.router)
api_router.include_router(recommendations.router)
api_router.include_router(reference_data.router)
