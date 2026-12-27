from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "BillWise AI"
    app_version: str = "0.1.0"
    cors_origins: list[str] = ["http://127.0.0.1:5173", "http://localhost:5173"]
    database_url: str = f"sqlite:///{(Path(__file__).resolve().parents[2] / 'data' / 'billwise.db').as_posix()}"

    model_config = SettingsConfigDict(
        env_prefix="BILLWISE_", env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
