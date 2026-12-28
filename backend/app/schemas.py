from typing import Literal
from pydantic import BaseModel, Field


class MatchedSkill(BaseModel):
    skill: str
    evidence: str


class MissingSkill(BaseModel):
    skill: str
    reason: str
    priority: Literal["alta", "média", "baixa"] = "média"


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