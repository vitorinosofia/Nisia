import logging

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import ValidationError

from app.career_chat import router as career_chat_router
from app.config import settings
from app.resume_formalizer import router as resume_formalizer_router
from app.schemas import (
    AdaptResumeRequest,
    AdaptResumeResponse,
    AnalyzeRequest,
    ExportResumeRequest,
    ExportResumeResponse,
    MergeResumeRequest,
    MergeResumeResponse,
)
from app.services.gemini_client import generate_json_from_gemini
from app.services.resume_extractor import (
    extract_text_from_pdf_bytes,
    normalize_resume_text,
)
from app.services.resume_exporter import build_filename, render_resume_pdf

logger = logging.getLogger(__name__)

# =============================================================================
# Aplicação e routers
# =============================================================================

app = FastAPI(title="nísia Python API", version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(career_chat_router)
app.include_router(resume_formalizer_router)

# =============================================================================
# Prompts e integração Gemini
# =============================================================================


def _build_analyze_prompt(body: AnalyzeRequest) -> str:
    return f"""
É o motor de análise da nísia.
Use APENAS factos explícitos no currículo. Nunca invente cargos, cursos, métricas ou experiências.
Responda em JSON com: match_score (0-100), headline, summary, matched_skills, missing_skills, study_plan.

Vaga: {body.job_title or "Não informada"}
URL: {body.job_url or "Não informada"}
Descrição:
{body.job_description}

Currículo:
{body.resume_text}
"""


def _build_adapt_prompt(body: AdaptResumeRequest) -> str:
    matched_dump = [item.model_dump() for item in body.matched_skills]
    missing_dump = [item.model_dump() for item in body.missing_skills]

    return f"""
Adapte o currículo abaixo para a vaga sem inventar experiências, empresas ou habilidades.
Reorganize apenas o que já existe para destacar aderência e gere perguntas curtas (missing_prompts)
sobre as lacunas para a candidata responder se tiver prática real nisso.

Retorne JSON com:
- adapted_resume_draft (string)
- highlights_prioritized (lista de strings)
- missing_prompts (lista de objetos com gap, question, placeholder)

Vaga: {body.job_title or "Não informada"}
Descrição:
{body.job_description}
Pontos compatíveis: {matched_dump}
Lacunas: {missing_dump}
Currículo original:
{body.resume_text}
"""


def _build_merge_prompt(body: MergeResumeRequest) -> str:
    answers_payload = [item.model_dump() for item in body.answers if item.answer.strip()]

    return f"""
É um assistente de revisão de currículo da nísia.
Integre APENAS as respostas confirmadas pela candidata ao rascunho adaptado.
Não invente métricas, cargos, empresas ou certificações que não estejam no rascunho ou nas respostas.
Se alguma resposta for vaga ou parcial, inclua um lembrete curto em remaining_notes.

Retorne JSON com:
- final_resume_text (string)
- incorporated_gaps (lista de strings)
- remaining_notes (lista de strings)

Vaga alvo: {body.job_title or "Não informada"}
Rascunho adaptado:
{body.adapted_resume_draft}

Respostas confirmadas:
{answers_payload}
"""


async def _call_gemini(prompt: str, temperature: float) -> dict:
    """Chama o Gemini e converte qualquer falha em HTTPException."""
    if not settings.gemini_api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY não encontrada em backend/.env.",
        )

    try:
        data = await generate_json_from_gemini(prompt, temperature=temperature)
        if not isinstance(data, dict):
            raise ValueError("Resposta inválida do Gemini.")
        return data
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Erro ao chamar o Gemini")
        msg = str(exc)
        unavailable = "503" in msg or "UNAVAILABLE" in msg or "high demand" in msg.lower()
        raise HTTPException(
            status_code=503 if unavailable else 502,
            detail=f"Erro no Gemini: {msg[:300]}",
        ) from exc


def _validate_response(model, data: dict):
    """Valida o JSON do Gemini contra o schema de resposta."""
    try:
        return model(**data)
    except ValidationError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Resposta do Gemini fora do formato esperado: {exc.errors()[0].get('msg', 'inválido')}",
        ) from exc


# =============================================================================
# Rotas
# =============================================================================


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "model": settings.gemini_model}


@app.post("/extract-pdf")
async def extract_pdf(file: UploadFile = File(...)) -> dict[str, object]:
    if file.content_type not in ("application/pdf", "application/octet-stream"):
        raise HTTPException(status_code=400, detail="Envie um ficheiro PDF válido.")

    raw_bytes = await file.read()
    return extract_text_from_pdf_bytes(raw_bytes, file.filename)


@app.post("/analyze-resume")
async def analyze_resume(body: AnalyzeRequest) -> dict:
    return await _call_gemini(_build_analyze_prompt(body), temperature=0.1)


@app.post("/adapt-resume", response_model=AdaptResumeResponse)
async def adapt_resume(body: AdaptResumeRequest) -> AdaptResumeResponse:
    data = await _call_gemini(_build_adapt_prompt(body), temperature=0.15)
    return _validate_response(AdaptResumeResponse, data)


@app.post("/adapt-resume/merge", response_model=MergeResumeResponse)
async def merge_resume_answers(body: MergeResumeRequest) -> MergeResumeResponse:
    data = await _call_gemini(_build_merge_prompt(body), temperature=0.15)
    return _validate_response(MergeResumeResponse, data)


@app.post("/adapt-resume/export", response_model=ExportResumeResponse)
def export_adapted_resume(body: ExportResumeRequest) -> ExportResumeResponse:
    clean_text = normalize_resume_text(body.final_resume_text)

    return ExportResumeResponse(
        filename=build_filename(body.job_title, "md"),
        markdown_content=f"{clean_text}\n",
        plain_text_content=clean_text,
    )


@app.post("/adapt-resume/export-pdf")
def export_adapted_resume_pdf(body: ExportResumeRequest) -> StreamingResponse:
    clean_text = normalize_resume_text(body.final_resume_text)
    filename = build_filename(body.job_title, "pdf")

    return StreamingResponse(
        render_resume_pdf(clean_text, body.job_title),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )