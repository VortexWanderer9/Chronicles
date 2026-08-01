from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Chronicles of Nepal API"
    app_version: str = "0.1.0"
    environment: str = "development"

    frontend_origin: str = "http://localhost:3000"
    cors_origins: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # PostgreSQL
    pg_dsn: str | None = None
    pg_pool_size: int = 10

    # Neo4j
    neo4j_uri: str | None = None
    neo4j_user: str = "neo4j"
    neo4j_password: str | None = None

    # Elasticsearch / OpenSearch
    es_endpoint: str | None = None
    es_index_prefix: str = "chronicles-nepal"

    # Redis
    redis_url: str | None = None


settings = Settings()
