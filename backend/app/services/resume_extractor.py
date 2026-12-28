import io
import re
from fastapi import HTTPException
from pypdf import PdfReader

MAX_PDF_BYTES = 10 * 1024 * 1024


def normalize_resume_text(raw: str) -> str:
    cleaned = raw.replace("\r\n", "\n").replace("\r", "\n")
    cleaned = re.sub(r"[ \t]+", " ", cleaned)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned.strip()


def extract_text_from_pdf_bytes(file_bytes: bytes, filename: str | None = None) -> dict[str, object]:
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Arquivo PDF vazio.")

    if len(file_bytes) > MAX_PDF_BYTES:
        raise HTTPException(status_code=400, detail="PDF excede o limite de 10 MB.")

    try:
        reader = PdfReader(io.BytesIO(file_bytes))
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Não foi possível abrir o PDF enviado.") from exc

    pages_text: list[str] = []
    for page in reader.pages:
        extracted = normalize_resume_text(page.extract_text() or "")
        if extracted:
            pages_text.append(extracted)

    full_text = "\n\n".join(pages_text).strip()
    if not full_text:
        raise HTTPException(
            status_code=422,
            detail="PDF sem texto selecionável (pode ser escaneado/imagem).",
        )

    return {
        "file_name": filename or "curriculo.pdf",
        "page_count": len(reader.pages),
        "char_count": len(full_text),
        "extracted_text": full_text,
    }