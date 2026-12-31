import io
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer


def build_resume_filename(title: str) -> str:
    safe = (
        title.strip()
        .lower()
        .replace("ã", "a")
        .replace("á", "a")
        .replace("à", "a")
        .replace("â", "a")
        .replace("é", "e")
        .replace("ê", "e")
        .replace("í", "i")
        .replace("ó", "o")
        .replace("ô", "o")
        .replace("õ", "o")
        .replace("ú", "u")
        .replace("ç", "c")
    )
    safe = "".join(char if char.isalnum() or char in ("-", "_") else "-" for char in safe)
    safe = "-".join(part for part in safe.split("-") if part)
    return f"{safe or 'curriculo'}.pdf"


def escape_pdf_text(value: str) -> str:
    return (
        value.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def render_resume_pdf(resume_text: str) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title="Currículo",
    )
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "ResumeTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=15,
        leading=18,
        textColor="#251823",
        spaceAfter=5,
    )
    heading_style = ParagraphStyle(
        "ResumeHeading",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=10,
        leading=13,
        textColor="#6B0F62",
        spaceBefore=7,
        spaceAfter=3,
    )
    body_style = ParagraphStyle(
        "ResumeBody",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor="#251823",
        spaceAfter=2,
    )

    lines = [line.strip() for line in resume_text.splitlines()]
    story = []
    is_first = True
    heading_markers = {
        "RESUMO PROFISSIONAL",
        "EXPERIÊNCIAS (PROFISSIONAL E ACADÊMICA)",
        "FORMAÇÃO ACADÊMICA",
        "HABILIDADES E FERRAMENTAS",
        "IDIOMAS",
    }

    for line in lines:
        if not line:
            story.append(Spacer(1, 2 * mm))
            continue

        escaped = escape_pdf_text(line)
        if is_first:
            story.append(Paragraph(escaped, title_style))
            is_first = False
        elif line in heading_markers:
            story.append(Paragraph(escaped, heading_style))
        elif line.startswith("•"):
            story.append(Paragraph(escaped, body_style))
        else:
            story.append(Paragraph(escaped, body_style))

    doc.build(story)
    return buffer.getvalue()
