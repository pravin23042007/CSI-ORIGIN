"""Sentinel configuration — loads from environment variables."""

import os
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Database
    database_url: str = "sqlite:///./sentinel.db"

    # JWT
    jwt_secret_key: str = "change-this-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expiration_minutes: int = 480

    # Server
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    # Decision thresholds (uncertainty score ranges)
    threshold_flow: int = 25
    threshold_narrow: int = 40
    threshold_rehearse: int = 60
    threshold_confirm: int = 75
    threshold_escalate: int = 90
    # Above escalate = FREEZE

    # Scoring weights (must sum to 100)
    weight_behaviour: int = 25
    weight_counterparty: int = 20
    weight_instruction: int = 20
    weight_context: int = 15
    weight_consequence: int = 20

    # Autonomy
    autonomy_recovery_rate: float = 2.0
    autonomy_decay_multiplier: float = 1.5

    # Demo
    demo_mode: bool = True

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",")]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
