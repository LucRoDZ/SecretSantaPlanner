from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=("../.env", ".env"), extra="ignore")

    database_url: str = "postgresql+psycopg://santa:santa@localhost:5432/santa"
    test_database_url: str = "postgresql+psycopg://santa:santa@localhost:5432/santa_test"
    cookie_secure: bool = True
    avatar_dir: str = "./data/avatars"
    log_level: str = "INFO"
    environment: Literal["dev", "test", "prod"] = "dev"


settings = Settings()
