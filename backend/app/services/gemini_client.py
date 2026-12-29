import asyncio
import json
import logging
import random
import re
from typing import Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

RETRYABLE_STATUS = {429, 500, 502, 503, 504}


def _extract_json_dict(raw_text: str) -> dict[str, Any]:
    cleaned = raw_text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1 and end >= start:
        cleaned = cleaned[start : end + 1]
    data = json.loads(cleaned)
    if not isinstance(data, dict):
        raise ValueError("A resposta do Gemini não é um objeto JSON.")
    return data


def _fast_thinking_config(model: str) -> dict[str, Any] | None:
    """Reduz o "raciocínio" dos modelos Flash, que deixa tarefas simples lentas."""
    if "flash" not in model:
        return None
    if model.startswith("gemini-2.5"):
        return {"thinkingBudget": 0}
    if model.startswith("gemini-3"):
        return {"thinkingLevel": "low"}
    return None


async def _call_gemini_once(
    model: str, prompt: str, temperature: float, fast: bool, timeout: float
) -> dict[str, Any]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": settings.gemini_api_key,
    }
    generation_config: dict[str, Any] = {
        "responseMimeType": "application/json",
        "temperature": temperature,
    }
    if fast and (thinking := _fast_thinking_config(model)):
        generation_config["thinkingConfig"] = thinking

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": generation_config,
    }

    async with httpx.AsyncClient(timeout=httpx.Timeout(timeout, connect=8.0)) as client:
        resp = await client.post(url, headers=headers, json=payload)

    if resp.status_code != 200:
        raise httpx.HTTPStatusError(
            f"Gemini {resp.status_code}: {resp.text[:300]}",
            request=resp.request,
            response=resp,
        )
    return resp.json()


async def generate_json_from_gemini(
    prompt: str,
    temperature: float = 0.1,
    *,
    fast: bool = False,
    timeout: float = 45.0,
) -> dict[str, Any]:
    primary = settings.gemini_model
    fallback = getattr(settings, "gemini_fallback_model", "") or ""
    models = list(dict.fromkeys(m for m in [primary, fallback] if m))

    last_error = "nenhum modelo configurado"
    last_exc: Exception | None = None
    for model in models:
        for attempt in range(2):
            try:
                raw_data = await _call_gemini_once(model, prompt, temperature, fast, timeout)
                candidates = raw_data.get("candidates") or [{}]
                parts = candidates[0].get("content", {}).get("parts", [])
                text = "".join(p.get("text", "") for p in parts if isinstance(p, dict))
                return _extract_json_dict(text)
            except (httpx.HTTPError, ValueError) as exc:
                last_exc = exc
                # Erros de tempo esgotado vêm sem mensagem: o nome do erro ajuda a identificar
                last_error = f"{model}: {type(exc).__name__} {exc}".strip()
                logger.warning("Falha no Gemini (tentativa %s): %s", attempt + 1, last_error)

                # Repetir um pedido que estourou o tempo só dobra a espera
                if isinstance(exc, httpx.TimeoutException) or attempt == 1:
                    break
                if (
                    isinstance(exc, httpx.HTTPStatusError)
                    and exc.response.status_code not in RETRYABLE_STATUS
                ):
                    break
                await asyncio.sleep(0.8 + random.uniform(0.05, 0.25))

    raise RuntimeError(f"Falha ao gerar resposta no Gemini: {last_error}") from last_exc