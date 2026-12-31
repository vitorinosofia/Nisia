from fastapi import APIRouter, Header, HTTPException
import httpx

from app.config import settings
from app.schemas import (
    CompanyJobCreate,
    CompanyJobUpdate,
    CompanyMessageLog,
    CompanyProfileUpsert,
)

router = APIRouter(prefix="/companies", tags=["companies"])


def _auth_headers(authorization: str | None) -> dict[str, str]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token Bearer obrigatório.")
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise HTTPException(
            status_code=500,
            detail="SUPABASE_URL ou SUPABASE_ANON_KEY não configurados em backend/.env.",
        )
    return {
        "apikey": settings.supabase_anon_key,
        "Authorization": authorization,
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }


async def _get_user_id(headers: dict[str, str]) -> str:
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(f"{settings.supabase_url}/auth/v1/user", headers=headers)
    if resp.status_code != 200:
        raise HTTPException(status_code=401, detail="Sessão inválida ou expirada.")
    return resp.json()["id"]


async def _get_my_company_id(
    client: httpx.AsyncClient, headers: dict[str, str], user_id: str
) -> str:
    resp = await client.get(
        f"{settings.supabase_url}/rest/v1/companies",
        params={"owner_id": f"eq.{user_id}", "select": "id", "limit": "1"},
        headers=headers,
    )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text[:300])
    rows = resp.json()
    if not rows:
        raise HTTPException(status_code=404, detail="Empresa não encontrada para este usuário.")
    return rows[0]["id"]


@router.get("/me")
async def get_my_company(authorization: str | None = Header(default=None)):
    headers = _auth_headers(authorization)
    user_id = await _get_user_id(headers)
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(
            f"{settings.supabase_url}/rest/v1/companies",
            params={"owner_id": f"eq.{user_id}", "select": "*"},
            headers=headers,
        )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text[:300])
    rows = resp.json()
    return rows[0] if rows else None


@router.put("/me")
async def upsert_my_company(
    payload: CompanyProfileUpsert,
    authorization: str | None = Header(default=None),
):
    headers = _auth_headers(authorization)
    user_id = await _get_user_id(headers)
    body = {**payload.model_dump(), "owner_id": user_id}
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(
            f"{settings.supabase_url}/rest/v1/companies?on_conflict=owner_id",
            json=body,
            headers={
                **headers,
                "Prefer": "resolution=merge-duplicates,return=representation",
            },
        )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text[:300])
    rows = resp.json()
    return rows[0] if rows else body


@router.get("/me/jobs")
async def list_my_jobs(authorization: str | None = Header(default=None)):
    headers = _auth_headers(authorization)
    user_id = await _get_user_id(headers)
    async with httpx.AsyncClient(timeout=15.0) as client:
        company_id = await _get_my_company_id(client, headers, user_id)
        resp = await client.get(
            f"{settings.supabase_url}/rest/v1/company_jobs",
            params={"company_id": f"eq.{company_id}", "order": "created_at.desc"},
            headers=headers,
        )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text[:300])
    return resp.json()


@router.post("/me/jobs", status_code=201)
async def create_my_job(
    payload: CompanyJobCreate,
    authorization: str | None = Header(default=None),
):
    headers = _auth_headers(authorization)
    user_id = await _get_user_id(headers)
    async with httpx.AsyncClient(timeout=15.0) as client:
        company_id = await _get_my_company_id(client, headers, user_id)
        resp = await client.post(
            f"{settings.supabase_url}/rest/v1/company_jobs",
            json={**payload.model_dump(), "company_id": company_id},
            headers=headers,
        )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text[:300])
    return resp.json()[0]


@router.patch("/me/jobs/{job_id}")
async def update_my_job(
    job_id: str,
    payload: CompanyJobUpdate,
    authorization: str | None = Header(default=None),
):
    headers = _auth_headers(authorization)
    user_id = await _get_user_id(headers)
    patch = {k: v for k, v in payload.model_dump().items() if v is not None}
    async with httpx.AsyncClient(timeout=15.0) as client:
        company_id = await _get_my_company_id(client, headers, user_id)
        resp = await client.patch(
            f"{settings.supabase_url}/rest/v1/company_jobs",
            params={"id": f"eq.{job_id}", "company_id": f"eq.{company_id}"},
            json=patch,
            headers=headers,
        )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text[:300])
    rows = resp.json()
    if not rows:
        raise HTTPException(status_code=404, detail="Vaga não encontrada.")
    return rows[0]


@router.post("/me/messages", status_code=201)
async def log_my_message(
    payload: CompanyMessageLog,
    authorization: str | None = Header(default=None),
):
    headers = _auth_headers(authorization)
    user_id = await _get_user_id(headers)
    async with httpx.AsyncClient(timeout=15.0) as client:
        company_id = await _get_my_company_id(client, headers, user_id)
        resp = await client.post(
            f"{settings.supabase_url}/rest/v1/company_messages",
            json={**payload.model_dump(), "company_id": company_id},
            headers=headers,
        )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text[:300])
    return resp.json()[0]