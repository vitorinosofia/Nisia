import os
from pathlib import Path
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=True)


def _clean_env_value(name: str, default: str = "") -> str:
    value = os.getenv(name, default).strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in ('"', "'"):
        value = value[1:-1].strip()
    return value


def _normalize_model(raw_model: str, default: str = "") -> str:
    cleaned = raw_model.strip().strip('"').strip("'")
    if cleaned.startswith("models/"):
        cleaned = cleaned.removeprefix("models/")
    return cleaned.strip() or default


class Settings:
    gemini_api_key: str = _clean_env_value("GEMINI_API_KEY", "")
    supabase_url: str = _clean_env_value("SUPABASE_URL", _clean_env_value("VITE_SUPABASE_URL", ""))
    supabase_anon_key: str = _clean_env_value(
        "SUPABASE_ANON_KEY",
        _clean_env_value("VITE_SUPABASE_ANON_KEY", ""),
    )
    gemini_model: str = _normalize_model(
        _clean_env_value("GEMINI_MODEL", "gemini-2.5-flash"),
        default="gemini-2.5-flash",
    )
    gemini_fallback_model: str = _normalize_model(
        _clean_env_value("GEMINI_FALLBACK_MODEL", ""),
        default="",
    )
    cors_origins: list[str] = [
        origin.strip().strip('"').strip("'")
        for origin in _clean_env_value(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        ).split(",")
        if origin.strip()
    ]


settings = Settings()