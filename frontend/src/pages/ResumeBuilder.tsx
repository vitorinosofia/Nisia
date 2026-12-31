import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Plus,
  Save,
  Sparkles,
  Undo2,
  Trash2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { pythonApi } from '../lib/pythonApi';

// Use o mesmo endereço da API que a página de análise usa
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

type ExperienceKind = 'professional' | 'academic';

interface ExperienceItem {
  id: string;
  kind: ExperienceKind;
  role: string;
  company: string;
  period: string;
  highlights: string;
}

interface EducationItem {
  id: string;
  course: string;
  institution: string;
  period: string;
}

interface LanguageItem {
  id: string;
  language: string;
  level: string;
}

/** Campos de texto que a IA pode revisar. Dados de contato não são enviados. */
interface FormalizableFields {
  targetRole: string;
  summary: string;
  skills: string;
  languages: string;
  experiences: { id: string; role: string; highlights: string }[];
  education: { id: string; course: string }[];
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatLanguagesText(items: LanguageItem[]): string {
  return items
    .map((item) => {
      const lang = item.language.trim();
      const lvl = item.level.trim();
      if (!lang && !lvl) return '';
      if (lang && lvl) return `${lang} (${lvl})`;
      return lang || lvl;
    })
    .filter(Boolean)
    .join(', ');
}

function buildResumePlainText(params: {
  title: string;
  fullName: string;
  targetRole: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  summary: string;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: string;
  languagesText: string;
}): string {
  const lines: string[] = [];

  if (params.fullName.trim()) lines.push(params.fullName.trim().toUpperCase());
  if (params.targetRole.trim()) lines.push(params.targetRole.trim());

  const contacts = [
    params.email.trim(),
    params.phone.trim(),
    params.location.trim(),
    params.linkedin.trim(),
    params.portfolio.trim(),
  ].filter(Boolean);
  if (contacts.length) lines.push(contacts.join(' · '));

  if (params.summary.trim()) {
    lines.push('', 'RESUMO PROFISSIONAL', params.summary.trim());
  }

  const validExp = params.experiences.filter(
    (e) => e.role.trim() || e.company.trim() || e.highlights.trim(),
  );
  if (validExp.length) {
    lines.push('', 'EXPERIÊNCIAS (PROFISSIONAL E ACADÊMICA)');
    for (const exp of validExp) {
      const kindLabel = exp.kind === 'academic' ? 'Acadêmica' : 'Profissional';
      const header = [exp.role.trim(), exp.company.trim()].filter(Boolean).join(' — ');
      const titleLine = header ? `[${kindLabel}] ${header}` : `[${kindLabel}]`;
      lines.push(exp.period.trim() ? `${titleLine} (${exp.period.trim()})` : titleLine);
      if (exp.highlights.trim()) {
        for (const raw of exp.highlights.split('\n')) {
          const item = raw.replace(/^[-•*]\s*/, '').trim();
          if (item) lines.push(`• ${item}`);
        }
      }
      lines.push('');
    }
  }

  const validEdu = params.education.filter(
    (ed) => ed.course.trim() || ed.institution.trim(),
  );
  if (validEdu.length) {
    lines.push('FORMAÇÃO ACADÊMICA');
    for (const ed of validEdu) {
      const header = [ed.course.trim(), ed.institution.trim()].filter(Boolean).join(' — ');
      lines.push(ed.period.trim() ? `${header} (${ed.period.trim()})` : header);
    }
    lines.push('');
  }

  if (params.skills.trim()) {
    lines.push('HABILIDADES E FERRAMENTAS', params.skills.trim(), '');
  }

  if (params.languagesText.trim()) {
    lines.push('IDIOMAS', params.languagesText.trim());
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function ResumeBuilder() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('Currículo Profissional');
  const [fullName, setFullName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [summary, setSummary] = useState('');

  const [experiences, setExperiences] = useState<ExperienceItem[]>([
    { id: makeId(), kind: 'professional', role: '', company: '', period: '', highlights: '' },
  ]);

  const [education, setEducation] = useState<EducationItem[]>([
    { id: makeId(), course: '', institution: '', period: '' },
  ]);

  const [skills, setSkills] = useState('');
  const [languagesList, setLanguagesList] = useState<LanguageItem[]>([
    { id: makeId(), language: 'Português', level: 'Nativo' },
  ]);

  const languagesText = useMemo(() => formatLanguagesText(languagesList), [languagesList]);

  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [formalizing, setFormalizing] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [original, setOriginal] = useState<{
    targetRole: string;
    summary: string;
    skills: string;
    languagesList: LanguageItem[];
    experiences: ExperienceItem[];
    education: EducationItem[];
  } | null>(null);

  const resumeText = useMemo(
    () =>
      buildResumePlainText({
        title,
        fullName,
        targetRole,
        email,
        phone,
        location,
        linkedin,
        portfolio,
        summary,
        experiences,
        education,
        skills,
        languagesText,
      }),
    [
      title,
      fullName,
      targetRole,
      email,
      phone,
      location,
      linkedin,
      portfolio,
      summary,
      experiences,
      education,
      skills,
      languagesText,
    ],
  );

  function addExperience() {
    setExperiences((prev) => [
      ...prev,
      { id: makeId(), kind: 'professional', role: '', company: '', period: '', highlights: '' },
    ]);
  }

  function removeExperience(id: string) {
    setExperiences((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  }

  function updateExperience(id: string, patch: Partial<ExperienceItem>) {
    setExperiences((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  function addEducation() {
    setEducation((prev) => [
      ...prev,
      { id: makeId(), course: '', institution: '', period: '' },
    ]);
  }

  function removeEducation(id: string) {
    setEducation((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  }

  function updateEducation(id: string, patch: Partial<EducationItem>) {
    setEducation((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  function addLanguage() {
    setLanguagesList((prev) => [...prev, { id: makeId(), language: '', level: '' }]);
  }

  function removeLanguage(id: string) {
    setLanguagesList((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  }

  function updateLanguage(id: string, patch: Partial<LanguageItem>) {
    setLanguagesList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  async function handleCopy() {
    if (!resumeText) return;
    await navigator.clipboard.writeText(resumeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleDownloadPdf() {
    if (!resumeText) return;

    setExportingPdf(true);
    setFeedback(null);
    try {
      const { blob, filename } = await pythonApi.exportBuiltResumePdf({
        final_resume_text: resumeText,
        job_title: title || 'Currículo',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setFeedback({ type: 'ok', text: 'PDF gerado e pronto para baixar.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? `Não foi possível gerar o PDF. ${err.message}` : 'Não foi possível gerar o PDF.',
      });
    } finally {
      setExportingPdf(false);
    }
  }

  async function handleFormalize() {
    setFeedback(null);

    const fields: FormalizableFields = {
      targetRole,
      summary,
      skills,
      languages: languagesText,
      experiences: experiences.map(({ id, role, highlights }) => ({ id, role, highlights })),
      education: education.map(({ id, course }) => ({ id, course })),
    };

    const hasText =
      summary.trim() || skills.trim() || experiences.some((e) => e.role.trim() || e.highlights.trim());
    if (!hasText) {
      setFeedback({ type: 'err', text: 'Escreva um resumo, uma experiência ou habilidades primeiro.' });
      return;
    }

    setFormalizing(true);
    try {
      const response = await fetch(`${API_URL}/formalize-resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(60_000),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const detail = typeof body?.detail === 'string' ? body.detail : 'sem detalhes';
        throw new Error(`Erro ${response.status}: ${detail}`);
      }
      const result = (await response.json()) as FormalizableFields;

      setOriginal({
        targetRole,
        summary,
        skills,
        languagesList,
        experiences,
        education,
      });

      setTargetRole(result.targetRole || targetRole);
      setSummary(result.summary || summary);
      setSkills(result.skills || skills);

      if (result.languages?.trim()) {
        const parsedLangs = result.languages
          .split(',')
          .map((chunk) => chunk.trim())
          .filter(Boolean)
          .map((chunk) => {
            const match = chunk.match(/^(.+?)\s*\((.+)\)$/);
            return match
              ? { id: makeId(), language: match[1].trim(), level: match[2].trim() }
              : { id: makeId(), language: chunk, level: '' };
          });
        if (parsedLangs.length) setLanguagesList(parsedLangs);
      }

      setExperiences(
        experiences.map((item) => {
          const revised = result.experiences.find((r) => r.id === item.id);
          return {
            ...item,
            role: revised?.role || item.role,
            highlights: revised?.highlights || item.highlights,
          };
        }),
      );
      setEducation(
        education.map((item) => ({
          ...item,
          course: result.education.find((r) => r.id === item.id)?.course || item.course,
        })),
      );

      setFeedback({ type: 'ok', text: 'Texto revisado. Confira se tudo continua verdadeiro antes de salvar.' });
    } catch (err) {
      const reason =
        err instanceof DOMException && err.name === 'TimeoutError'
          ? 'O servidor não respondeu em 60 segundos.'
          : err instanceof Error
            ? err.message
            : 'Erro inesperado.';
      setFeedback({ type: 'err', text: `Não foi possível formalizar. ${reason}` });
    } finally {
      setFormalizing(false);
    }
  }

  function handleUndo() {
    if (!original) return;
    setTargetRole(original.targetRole);
    setSummary(original.summary);
    setSkills(original.skills);
    setLanguagesList(original.languagesList);
    setExperiences(original.experiences);
    setEducation(original.education);
    setOriginal(null);
    setFeedback({ type: 'ok', text: 'Seu texto original foi restaurado.' });
  }

  async function handleSaveToProfile(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (resumeText.trim().length < 50) {
      setFeedback({
        type: 'err',
        text: 'Preencha pelo menos nome, contato/objetivo e uma experiência ou formação antes de salvar.',
      });
      return;
    }

    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate('/entrar', { replace: true });
        return;
      }

      const safeTitle = (title.trim() || 'curriculo-nisia').replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileName = `${safeTitle}.txt`;
      const filePath = `${user.id}/builder-${Date.now()}.txt`;

      const { data: inserted, error: insertError } = await supabase
        .from('resumes')
        .insert({
          user_id: user.id,
          file_name: fileName,
          file_path: filePath,
          extracted_text: resumeText,
        })
        .select('id')
        .single();

      if (insertError) throw insertError;

      const profilePatch: Record<string, unknown> = {
        id: user.id,
        active_resume_id: inserted.id,
        updated_at: new Date().toISOString(),
      };
      if (fullName.trim()) profilePatch.full_name = fullName.trim();
      if (targetRole.trim()) profilePatch.target_role = targetRole.trim();
      if (linkedin.trim()) profilePatch.linkedin_url = linkedin.trim();

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(profilePatch, { onConflict: 'id' });

      if (profileError) throw profileError;

      setFeedback({
        type: 'ok',
        text: 'Currículo salvo e definido como ativo no seu perfil!',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível salvar o currículo.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 pt-6 sm:pt-10 pb-14 space-y-7">
      <header className="space-y-2">
        <Link
          to="/perfil"
          className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#6B0F62] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para o perfil
        </Link>
        <h1 className="text-[34px] sm:text-[48px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em]">
          Montar currículo
        </h1>
        <p className="text-[14px] text-[#57454F] max-w-2xl">
          Preencha seus dados no padrão de currículo, revise a prévia ao lado e salve direto na sua conta para usar nas análises e vagas.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSaveToProfile} className="lg:col-span-7">
          <fieldset disabled={formalizing} className="min-w-0 space-y-5">
            {/* 1. Dados pessoais e contato */}
            <section className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-6 space-y-4">
              <h2 className="text-[18px] font-extrabold text-[#251823]">
                1. Dados pessoais e contato
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1 text-xs font-bold text-[#251823]">
                  Nome do arquivo / versão
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="nisia-input"
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-[#251823]">
                  Nome completo
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex.: Mariana Costa"
                    className="nisia-input"
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-[#251823]">
                  Cargo / área pretendida
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="Ex.: Desenvolvedora Front-end Júnior"
                    className="nisia-input"
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-[#251823]">
                  E-mail
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="nisia-input"
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-[#251823]">
                  Telefone / WhatsApp
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="nisia-input"
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-[#251823]">
                  Cidade / Estado (ou Remoto)
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="São Paulo, SP"
                    className="nisia-input"
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-[#251823]">
                  LinkedIn
                  <input
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="nisia-input"
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-[#251823]">
                  Portfólio / GitHub
                  <input
                    type="url"
                    value={portfolio}
                    onChange={(e) => setPortfolio(e.target.value)}
                    placeholder="https://github.com/..."
                    className="nisia-input"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-bold text-[#251823]">
                Resumo profissional / objetivo
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="2 a 4 linhas sobre sua experiência, foco atual e o que você entrega."
                  className="nisia-input"
                />
              </label>
            </section>

            {/* 2. Experiências (Profissional ou Acadêmica) */}
            <section className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[18px] font-extrabold text-[#251823]">
                  2. Experiência profissional
                </h2>
                <button
                  type="button"
                  onClick={addExperience}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1F1F1F] bg-[#F4E7F1] px-3 py-1.5 text-xs font-extrabold text-[#6B0F62]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Adicionar
                </button>
              </div>

              <div className="space-y-4">
                {experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="rounded-[16px] border border-[#DACECA] bg-[#FAF6F0] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-[#6B0F62]">
                          Experiência {idx + 1}
                        </span>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateExperience(exp.id, { kind: 'professional' })}
                            aria-pressed={exp.kind === 'professional'}
                            className={`rounded-full px-3 py-1 text-[11px] font-extrabold border border-[#1F1F1F] transition-opacity ${
                              exp.kind === 'professional'
                                ? 'bg-[#9CC322] text-[#251823]'
                                : 'bg-[#EFF5D7] text-[#354707] opacity-65 hover:opacity-100'
                            }`}
                          >
                            Profissional
                          </button>

                          <button
                            type="button"
                            onClick={() => updateExperience(exp.id, { kind: 'academic' })}
                            aria-pressed={exp.kind === 'academic'}
                            className={`rounded-full px-3 py-1 text-[11px] font-extrabold border border-[#1F1F1F] transition-opacity ${
                              exp.kind === 'academic'
                                ? 'bg-[#F47B20] text-[#251823]'
                                : 'bg-[#FCEBD9] text-[#6D310D] opacity-65 hover:opacity-100'
                            }`}
                          >
                            Acadêmica
                          </button>
                        </div>
                      </div>

                      {experiences.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeExperience(exp.id)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#8E213C] hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remover
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                        placeholder={
                          exp.kind === 'academic'
                            ? 'Função (ex.: Iniciação científica)'
                            : 'Cargo (ex.: Analista Jr)'
                        }
                        className="nisia-input bg-[#FFFDFA]"
                      />
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                        placeholder={
                          exp.kind === 'academic'
                            ? 'Laboratório / Grupo / Instituição'
                            : 'Empresa'
                        }
                        className="nisia-input bg-[#FFFDFA]"
                      />
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) => updateExperience(exp.id, { period: e.target.value })}
                        placeholder="Período (ex.: 2024 - atual)"
                        className="nisia-input bg-[#FFFDFA]"
                      />
                    </div>

                    <textarea
                      rows={3}
                      value={exp.highlights}
                      onChange={(e) => updateExperience(exp.id, { highlights: e.target.value })}
                      placeholder="Principais entregas e atividades (1 por linha)"
                      className="nisia-input bg-[#FFFDFA]"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Formação acadêmica */}
            <section className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[18px] font-extrabold text-[#251823]">
                  3. Formação acadêmica
                </h2>
                <button
                  type="button"
                  onClick={addEducation}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1F1F1F] bg-[#F4E7F1] px-3 py-1.5 text-xs font-extrabold text-[#6B0F62]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Adicionar
                </button>
              </div>

              <div className="space-y-3">
                {education.map((ed) => (
                  <div
                    key={ed.id}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_140px_auto] gap-2.5 items-center"
                  >
                    <input
                      type="text"
                      value={ed.course}
                      onChange={(e) => updateEducation(ed.id, { course: e.target.value })}
                      placeholder="Curso"
                      className="nisia-input"
                    />
                    <input
                      type="text"
                      value={ed.institution}
                      onChange={(e) => updateEducation(ed.id, { institution: e.target.value })}
                      placeholder="Instituição"
                      className="nisia-input"
                    />
                    <input
                      type="text"
                      value={ed.period}
                      onChange={(e) => updateEducation(ed.id, { period: e.target.value })}
                      placeholder="Ano / período"
                      className="nisia-input"
                    />
                    {education.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEducation(ed.id)}
                        aria-label="Remover formação"
                        className="p-2 text-[#8E213C] hover:bg-[#FCE9EB] rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Habilidades e idiomas */}
            <section className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-6 space-y-4">
              <h2 className="text-[18px] font-extrabold text-[#251823]">
                4. Habilidades e idiomas
              </h2>

              <label className="block space-y-1 text-xs font-bold text-[#251823]">
                Habilidades técnicas / ferramentas
                <textarea
                  rows={2}
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="Ex.: React, TypeScript, Excel, SQL, Figma, Atendimento"
                  className="nisia-input"
                />
              </label>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#251823]">Idiomas</span>
                  <button
                    type="button"
                    onClick={addLanguage}
                    className="inline-flex items-center gap-1 rounded-full border border-[#1F1F1F] bg-[#F4E7F1] px-3 py-1 text-xs font-extrabold text-[#6B0F62]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar idioma
                  </button>
                </div>

                <div className="space-y-2">
                  {languagesList.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-center"
                    >
                      <input
                        type="text"
                        value={item.language}
                        onChange={(e) => updateLanguage(item.id, { language: e.target.value })}
                        placeholder="Idioma (ex.: Inglês)"
                        className="nisia-input"
                      />
                      <input
                        type="text"
                        value={item.level}
                        onChange={(e) => updateLanguage(item.id, { level: e.target.value })}
                        placeholder="Nível (ex.: Intermediário, B2, Nativo)"
                        className="nisia-input"
                      />
                      {languagesList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLanguage(item.id)}
                          aria-label="Remover idioma"
                          className="p-2 text-[#8E213C] hover:bg-[#FCE9EB] rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {feedback && (
              <p
                role="status"
                className={`rounded-[14px] px-4 py-3 text-xs font-bold border ${
                  feedback.type === 'ok'
                    ? 'bg-[#EFF5D7] text-[#354707] border-[#354707]/30'
                    : 'bg-[#FCE9EB] text-[#8E213C] border-[#8E213C]/30'
                }`}
              >
                {feedback.text}
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <button
                type="button"
                onClick={handleFormalize}
                disabled={formalizing}
                aria-busy={formalizing}
                className="nisia-btn-secondary w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Sparkles className={`w-4 h-4 ${formalizing ? 'animate-pulse' : ''}`} />
                <span>{formalizing ? 'Formalizando...' : 'Formalizar meu currículo'}</span>
              </button>

              {original && (
                <button type="button" onClick={handleUndo} className="nisia-btn-secondary w-full sm:w-auto">
                  <Undo2 className="w-4 h-4" />
                  <span>Desfazer</span>
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="nisia-btn-primary w-full sm:w-auto disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Salvando no perfil...' : 'Salvar currículo no perfil'}</span>
              </button>
            </div>
          </fieldset>
        </form>

        {/* Prévia em tempo real */}
        <aside className="lg:col-span-5 bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] overflow-hidden lg:sticky lg:top-6">
          <div className="bg-[#9CC322] border-b border-[#1F1F1F] px-5 py-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#251823]">
              <FileText className="w-4 h-4" />
              <span className="text-xs font-extrabold uppercase tracking-wider">
                Prévia do currículo
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-full border border-[#1F1F1F] bg-[#FFFDFA] px-3 py-1 text-[11px] font-bold text-[#251823]"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadPdf()}
                disabled={exportingPdf || !resumeText}
                className="rounded-full border border-[#1F1F1F] bg-[#6B0F62] px-3 py-1 text-[11px] font-bold text-[#FFFDFA] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {exportingPdf ? 'Gerando PDF...' : 'Baixar PDF'}
              </button>
            </div>
          </div>

          <pre className="p-5 text-[12px] leading-relaxed text-[#251823] whitespace-pre-wrap font-sans max-h-[68vh] overflow-y-auto">
            {resumeText || 'Comece a preencher os campos ao lado para ver a prévia aqui.'}
          </pre>
        </aside>
      </div>
    </div>
  );
}

export default ResumeBuilder;