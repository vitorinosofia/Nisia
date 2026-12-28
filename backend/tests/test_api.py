import io
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_extract_pdf_rejects_non_pdf():
    res = client.post(
        "/extract-pdf",
        files={"file": ("nota.txt", io.BytesIO(b"oi"), "text/plain")},
    )
    assert res.status_code == 400


def test_export_resume():
    res = client.post(
        "/adapt-resume/export",
        json={
            "final_resume_text": "Experiência com React, TypeScript e revisão de APIs REST.",
            "job_title": "Front-end Júnior",
            "incorporated_gaps": ["TypeScript"],
            "remaining_notes": ["Confirmar métricas de projeto."],
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["filename"] == "front-end-j-nior-nisia.md" or data["filename"].endswith("-nisia.md")
    assert "Front-end Júnior" in data["markdown_content"]