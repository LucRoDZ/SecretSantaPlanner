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
    # Spec F02: 5 per minute per IP. Only the local/e2e compose raises it (many logins per run).
    login_rate_limit: str = "5/minute"
    # Spec R17: 20 joins per minute per IP. Same local/e2e override as the login limit.
    join_rate_limit: str = "20/minute"


settings = Settings()
