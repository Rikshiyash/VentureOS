from pydantic_settings import BaseSettings, SettingsConfigDict
import os

class Settings(BaseSettings):
    GROQ_API_KEY: str
    GEMINI_API_KEY: str = ""
    REDIS_URL: str = "redis://localhost:6379"
    MONGODB_URL: str
    SERPER_API_KEY: str = ""
    FAISS_INDEX_PATH: str = "./data/faiss.index"
    MAX_CONCURRENT_AGENTS: int = 10
    SESSION_TTL_SECONDS: int = 3600

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(__file__), ".env"),
        env_file_encoding="utf-8"
    )

settings = Settings()
