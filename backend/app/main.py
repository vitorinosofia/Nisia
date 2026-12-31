import logging

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import ValidationError

from app.routers.career_chat import router as career_chat_router
from app.routers.companies import router as companies_router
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
from app.services.resume_extractor import extract_text_from_pdf_bytes
from app.services.resume_exporter import build_resume_filename, render_resume_pdf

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
app.include_router(companies_router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "nisia-python-api"}


@app.post("/export-resume-pdf")
async def export_resume_pdf(payload: ExportResumeRequest):
    pdf_bytes = render_resume_pdf(payload.final_resume_text)
    filename = build_resume_filename(payload.job_title or "curriculo")
    return StreamingResponse(
        iter([pdf_bytes]),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/extract-pdf")
async def extract_pdf(file: UploadFile = File(...)):
    content_type = (file.content_type or "").lower()
    if content_type not in ("application/pdf", "application/octet-stream"):
        raise HTTPException(status_code=400, detail="Envie um arquivo PDF.")
    return extract_text_from_pdf_bytes(await file.read(), file.filename)


@app.post("/analyze-resume")
async def analyze_resume(payload: AnalyzeRequest):
    prompt = f"""
Você é um analisador de carreira da nísia.
Compare APENAS o currículo com a vaga.
Nunca invente experiências, formação, ferramentas ou habilidades.

Responda apenas JSON com:
- match_score: inteiro de 0 a 100
- headline: título curto
- summary: resumo objetivo
- matched_skills: lista de {{skill, evidence}}
- missing_skills: lista de {{skill, reason, priority}}
- study_plan: lista de {{gap, duration, steps}}

Vaga: {payload.job_title or "Não informada"}
Descrição:
{payload.job_description}

Currículo:
{payload.resume_text}
"""
    try:
        data = await generate_json_from_gemini(prompt, temperature=0.1)
        if not isinstance(data, dict):
            raise ValueError("Resposta inválida.")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Erro no Gemini: {str(exc)[:300]}") from exc

    match_score = max(0, min(100, round(float(data.get("match_score", 0)))))
    return {
        "match_score": match_score,
        "headline": str(data.get("headline") or "Resultado de compatibilidade"),
        "summary": str(data.get("summary") or "Leitura baseada nas evidências fornecidas."),
        "matched_skills": data.get("matched_skills") if isinstance(data.get("matched_skills"), list) else [],
        "missing_skills": data.get("missing_skills") if isinstance(data.get("missing_skills"), list) else [],
        "study_plan": data.get("study_plan") if isinstance(data.get("study_plan"), list) else [],
    }


@app.post("/adapt-resume", response_model=AdaptResumeResponse)
async def adapt_resume(payload: AdaptResumeRequest):
    prompt = f"""
Você adapta currículo à vaga sem inventar dados.
Use apenas o currículo original e os elementos comprovados abaixo.
Reorganize e priorize informações. Formule lacunas como perguntas, nunca como fatos.

Responda apenas JSON com:
- adapted_resume_draft
- highlights_prioritized
- missing_prompts: lista de {{"gap","question","placeholder"}}
- disclaimer

Cargo da vaga: {payload.job_title or "Não informado"}
Descrição:
{payload.job_description}

Currículo original:
{payload.resume_text}

Habilidades correspondentes:
{payload.matched_skills}

Lacunas:
{payload.missing_skills}
"""
    try:
        data = await generate_json_from_gemini(prompt, temperature=0.2)
        return AdaptResumeResponse(
            adapted_resume_draft=str(data.get("adapted_resume_draft") or payload.resume_text),
            highlights_prioritized=data.get("highlights_prioritized") if isinstance(data.get("highlights_prioritized"), list) else [],
            missing_prompts=data.get("missing_prompts") if isinstance(data.get("missing_prompts"), list) else [],
        )
    except HTTPException:
        raise
    except ValidationError as exc:
        raise HTTPException(status_code=502, detail="O Gemini respondeu fora do formato esperado.") from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Erro no Gemini: {str(exc)[:300]}") from exc


@app.post("/adapt-resume/merge", response_model=MergeResumeResponse)
async def merge_adapted_resume(payload: MergeResumeRequest):
    if not payload.answers:
        return MergeResumeResponse(
            final_resume_text=payload.adapted_resume_draft,
            incorporated_gaps=[],
            remaining_notes=["Nenhuma resposta confirmada foi fornecida."],
        )

    incorporated = [answer.gap for answer in payload.answers]
    final_text = payload.adapted_resume_draft
    additions = "\n".join(
        f"- {answer.gap}: {answer.answer}" for answer in payload.answers
    )
    final_text = f"{final_text.rstrip()}\n\nINFORMAÇÕES CONFIRMADAS\n{additions}"
    return MergeResumeResponse(
        final_resume_text=final_text,
        incorporated_gaps=incorporated,
        remaining_notes=[],
    )


@app.post("/adapt-resume/export-pdf")
async def export_adapted_resume_pdf(payload: ExportResumeRequest):
    pdf_bytes = render_resume_pdf(payload.final_resume_text)
    filename = build_resume_filename(payload.job_title or "curriculo-adaptado")
    return StreamingResponse(
        iter([pdf_bytes]),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/explain-gap")
async def explain_gap(payload: dict):
    skill = str(payload.get("skill") or "").strip()
    reason = str(payload.get("reason") or "").strip()
    job_title = str(payload.get("job_title") or "").strip()
    if not skill:
        raise HTTPException(status_code=400, detail="Informe a habilidade para explicar.")

    prompt = f"""
Explique em português do Brasil, de forma breve e prática, como a pessoa pode desenvolver esta lacuna.
Não invente experiência nem prometa contratação.
Use até 4 frases e sugira um exercício concreto.

Habilidade: {skill}
Motivo da lacuna: {reason or "Não há evidência suficiente no currículo."}
Vaga: {job_title or "Não informada"}
"""
    try:
        data = await generate_json_from_gemini(
            f"{prompt}\nResponda JSON com: {{\"explanation\":\"...\"}}",
            temperature=0.2,
        )
        explanation = str(data.get("explanation") or "").strip()
        if not explanation:
            raise ValueError("Resposta sem explicação.")
        return {"explanation": explanation}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Erro no Gemini: {str(exc)[:300]}") from exc