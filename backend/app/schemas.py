from typing import Literal
from pydantic import BaseModel, Field, field_validator


class MatchedSkill(BaseModel):
    skill: str
    evidence: str


class MissingSkill(BaseModel):
    skill: str
    reason: str
    priority: Literal["alta", "média", "baixa"] = "média"

    @field_validator("priority", mode="before")
    @classmethod
    def normalize_priority(cls, value: object) -> str:
        if isinstance(value, str):
            normalized = value.strip().lower()
            if normalized == "media":
                return "média"
            if normalized in ("alta", "média", "baixa"):
                return normalized
        return "média"


class AnalyzeRequest(BaseModel):
    resume_text: str = Field(..., min_length=20)
    job_description: str = Field(..., min_length=20)
    job_title: str | None = None
    job_url: str | None = None


class AdaptResumeRequest(BaseModel):
    resume_text: str = Field(..., min_length=20)
    job_description: str = Field(..., min_length=20)
    job_title: str | None = None
    matched_skills: list[MatchedSkill] = Field(default_factory=list)
    missing_skills: list[MissingSkill] = Field(default_factory=list)


class MissingPrompt(BaseModel):
    gap: str
    question: str
    placeholder: str


class AdaptResumeResponse(BaseModel):
    adapted_resume_draft: str
    highlights_prioritized: list[str]
    missing_prompts: list[MissingPrompt]
    disclaimer: str = "Rascunho gerado apenas com base no currículo enviado; revise antes de usar."


class GapAnswer(BaseModel):
    gap: str
    answer: str = Field(..., min_length=1)


class MergeResumeRequest(BaseModel):
    adapted_resume_draft: str = Field(..., min_length=20)
    answers: list[GapAnswer] = Field(default_factory=list)
    job_title: str | None = None


class MergeResumeResponse(BaseModel):
    final_resume_text: str
    incorporated_gaps: list[str]
    remaining_notes: list[str]


class ExportResumeRequest(BaseModel):
    final_resume_text: str = Field(..., min_length=20)
    job_title: str | None = None
    incorporated_gaps: list[str] = Field(default_factory=list)
    remaining_notes: list[str] = Field(default_factory=list)


class ExportResumeResponse(BaseModel):
    filename: str
    markdown_content: str
    plain_text_content: str


class CompanyProfileUpsert(BaseModel):
    name: str = Field(default="", max_length=200)
    tagline: str = Field(default="", max_length=500)
    about: str = Field(default="", max_length=5000)
    sector: str = Field(default="", max_length=200)
    size: str = Field(default="", max_length=100)
    location: str = Field(default="", max_length=200)
    website: str = Field(default="", max_length=500)
    culture_highlights: list[str] = Field(default_factory=list)
    hiring_areas: list[str] = Field(default_factory=list)


class CompanyJobCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=300)
    description: str = Field(default="", max_length=10000)
    area: str = Field(default="", max_length=200)
    seniority: str = Field(default="", max_length=100)
    work_model: str = Field(default="", max_length=100)
    location: str = Field(default="", max_length=200)
    status: Literal["Ativa", "Rascunho"] = "Rascunho"


class CompanyJobUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=300)
    description: str | None = Field(default=None, max_length=10000)
    area: str | None = Field(default=None, max_length=200)
    seniority: str | None = Field(default=None, max_length=100)
    work_model: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=200)
    status: Literal["Ativa", "Rascunho"] | None = None


class CompanyMessageLog(BaseModel):
    talent_id: str = Field(..., max_length=100)
    talent_name: str = Field(default="", max_length=200)
    subject: str = Field(default="", max_length=500)
    message: str = Field(default="", max_length=10000)