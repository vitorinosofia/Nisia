import io
import re
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.config import settings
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

app = FastAPI(title="nísia Python API", version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _escape_pdf_text(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "model": settings.gemini_model}


@app.post("/extract-pdf")
async def extract_pdf(file: UploadFile = File(...)) -> dict[str, object]:
    if file.content_type not in ("application/pdf", "application/octet-stream"):
        raise HTTPException(status_code=400, detail="Envie um arquivo PDF válido.")

    raw_bytes = await file.read()
    return extract_text_from_pdf_bytes(raw_bytes, file.filename)


@app.post("/analyze-resume")
async def analyze_resume(body: AnalyzeRequest) -> dict:
    prompt = f"""
Você é o motor de análise do nísia.
Use APENAS fatos explícitos no currículo. Nunca invente cargos, cursos, métricas ou experiências.
Responda em JSON com: match_score (0-100), headline, summary, matched_skills, missing_skills, study_plan.

Vaga: {body.job_title or "Não informada"}
URL: {body.job_url or "Não informada"}
Descrição:
{body.job_description}

Currículo:
{body.resume_text}
"""
    return await generate_json_from_gemini(prompt, temperature=0.1)


@app.post("/adapt-resume", response_model=AdaptResumeResponse)
async def adapt_resume(body: AdaptResumeRequest) -> AdaptResumeResponse:
    matched_dump = [item.model_dump() for item in body.matched_skills]
    missing_dump = [item.model_dump() for item in body.missing_skills]

    prompt = f"""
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
    data = await generate_json_from_gemini(prompt, temperature=0.15)
    return AdaptResumeResponse(**data)


@app.post("/adapt-resume/merge", response_model=MergeResumeResponse)
async def merge_resume_answers(body: MergeResumeRequest) -> MergeResumeResponse:
    answers_payload = [item.model_dump() for item in body.answers if item.answer.strip()]
    prompt = f"""
Você é um assistente de revisão de currículo da nísia.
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
    data = await generate_json_from_gemini(prompt, temperature=0.15)
    return MergeResumeResponse(**data)


@app.post("/adapt-resume/export", response_model=ExportResumeResponse)
def export_adapted_resume(body: ExportResumeRequest) -> ExportResumeResponse:
    clean_text = normalize_resume_text(body.final_resume_text)
    slug = re.sub(r"[^a-z0-9]+", "-", (body.job_title or "curriculo").lower()).strip("-")
    filename = f"{slug or 'curriculo'}.md"

    return ExportResumeResponse(
        filename=filename,
        markdown_content=f"{clean_text}\n",
        plain_text_content=clean_text,
    )


@app.post("/adapt-resume/export-pdf")
def export_adapted_resume_pdf(body: ExportResumeRequest) -> StreamingResponse:
    clean_text = normalize_resume_text(body.final_resume_text)
    slug = re.sub(r"[^a-z0-9]+", "-", (body.job_title or "curriculo").lower()).strip("-")
    filename = f"{slug or 'curriculo'}.pdf"

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=15 * mm,
        bottomMargin=15 * mm,
        title=body.job_title or "Currículo",
    )

    styles = getSampleStyleSheet()
    ink = colors.HexColor("#1F1F1F")
    muted = colors.HexColor("#57454F")
    rule = colors.HexColor("#DACECA")

    role_style = ParagraphStyle(
        "ResumeRole",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9.5,
        leading=13,
        textColor=muted,
        spaceAfter=10,
    )
    section_style = ParagraphStyle(
        "ResumeSection",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=10.5,
        leading=14,
        textColor=ink,
        spaceBefore=12,
        spaceAfter=5,
    )
    body_style = ParagraphStyle(
        "ResumeBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=10,
        leading=14.2,
        textColor=ink,
        spaceAfter=4,
    )
    bullet_style = ParagraphStyle(
        "ResumeBullet",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.8,
        leading=14,
        textColor=ink,
        leftIndent=12,
        firstLineIndent=-10,
        spaceAfter=3.5,
    )

    story = []

    if body.job_title:
        story.append(Paragraph(_escape_pdf_text(body.job_title.strip()), role_style))

    lines = clean_text.splitlines()
    for i, raw_line in enumerate(lines):
        line = raw_line.strip()
        if not line:
            story.append(Spacer(1, 5))
            continue

        heading_candidate = re.sub(r"^#+\s*", "", line).rstrip(":").strip()
        is_section = (
            line.startswith("#")
            or (
                len(heading_candidate) <= 45
                and heading_candidate.isupper()
                and not heading_candidate.startswith(("- ", "• ", "* "))
            )
            or (line.endswith(":") and len(heading_candidate) <= 45)
        )

        if i == 0 and not is_section and len(line) <= 70:
            title_style = ParagraphStyle(
                "ResumeTitle",
                parent=styles["Heading1"],
                fontName="Helvetica-Bold",
                fontSize=16,
                leading=20,
                textColor=ink,
                spaceAfter=4,
            )
            story.append(Paragraph(_escape_pdf_text(line), title_style))
            continue

        if is_section:
            sec_table = Table(
                [[Paragraph(_escape_pdf_text(heading_candidate.upper()), section_style)]],
                colWidths=[178 * mm],
            )
            sec_table.setStyle(
                TableStyle([
                    ("LINEBELOW", (0, 0), (-1, -1), 0.75, rule),
                    ("TOPPADDING", (0, 0), (-1, -1), 6),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ])
            )
            story.append(sec_table)
            story.append(Spacer(1, 3))
        elif line.startswith(("- ", "• ", "* ")):
            item = _escape_pdf_text(line[2:].strip())
            story.append(Paragraph(f"• {item}", bullet_style))
        else:
            story.append(Paragraph(_escape_pdf_text(line), body_style))

    doc.build(story)
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )