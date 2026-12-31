import { type FormEvent, useEffect, useId, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowUpRight, Check, Plus, X } from 'lucide-react';
import { COMPANY_FOCUS_PLUM, CompanyShell } from '../../components/CompanyShell';
import { useActiveCompany } from '../../hooks/useActiveCompany';
import { supabase } from '../../lib/supabase';

const SENIORITY_LEVELS = [
  'Jovem Aprendiz',
  'Estágio',
  'Trainee',
  'Júnior',
  'Pleno',
  'Sênior',
  'Especialista / Tech Lead',
  'Coordenação / Supervisão',
  'Gerência',
  'Diretoria / C-Level',
] as const;

const ENTRY_LEVELS = new Set(['Jovem Aprendiz', 'Estágio', 'Júnior']);

const SUGGESTED_STAGES = [
  'Triagem de perfil',
  'Conversa inicial com RH',
  'Desafio prático',
  'Entrevista técnica',
  'Entrevista com liderança',
  'Proposta',
] as const;

type JobStatus = 'Ativa' | 'Concluída' | 'Rascunho';

export function CompanyJobEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { company, ensureCompany } = useActiveCompany();

  const [title, setTitle] = useState(id ? 'Desenvolvedora Frontend Pleno' : '');
  const [area, setArea] = useState('Engenharia de Software');
  const [seniority, setSeniority] = useState<string>('Pleno');
  const [model, setModel] = useState('Remoto');
  const [city, setCity] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [scheduleInfo, setScheduleInfo] = useState('Horário flexível · 40h/semana');
  const [cultureSummary, setCultureSummary] = useState('');
  const [niceToHave, setNiceToHave] = useState('');
  const [description, setDescription] = useState('');
  const [jobStatus, setJobStatus] = useState<JobStatus>('Ativa');
  const [stages, setStages] = useState<string[]>([
    'Triagem de perfil',
    'Entrevista com liderança',
    'Proposta',
  ]);
  const [newStage, setNewStage] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const titleId = useId();
  const areaId = useId();
  const seniorityId = useId();
  const modelId = useId();
  const cityId = useId();
  const salaryId = useId();
  const scheduleId = useId();
  const cultureId = useId();
  const niceToHaveId = useId();
  const descriptionId = useId();
  const statusId = useId();
  const stageInputId = useId();

  useEffect(() => {
    if (!id) return;
    void (async () => {
      const { data, error } = await supabase
        .from('company_jobs')
        .select(
          'id,title,area,seniority,work_model,location,description,salary_range,schedule_info,culture_summary,nice_to_have,status,selection_stages',
        )
        .eq('id', id)
        .maybeSingle();
      if (error || !data) return;
      setTitle(data.title);
      setArea(data.area || 'Engenharia de Software');
      setSeniority(data.seniority || 'Pleno');
      setModel(data.work_model || 'Remoto');
      setCity(data.location || '');
      setDescription(data.description || '');
      setSalaryRange(data.salary_range || '');
      setScheduleInfo(data.schedule_info || 'Horário flexível · 40h/semana');
      setCultureSummary(data.culture_summary || '');
      setNiceToHave(data.nice_to_have || '');
      if (data.status === 'Ativa' || data.status === 'Concluída' || data.status === 'Rascunho') {
        setJobStatus(data.status);
      }
      if (Array.isArray(data.selection_stages) && data.selection_stages.length > 0) {
        setStages(data.selection_stages.map(String));
      }
    })();
  }, [id]);

  function addStage(label: string) {
    const clean = label.trim();
    if (!clean) return;
    setStages((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setNewStage('');
  }

  function removeStage(label: string) {
    setStages((prev) => (prev.length > 1 ? prev.filter((item) => item !== label) : prev));
  }

  const isEntryLevel = ENTRY_LEVELS.has(seniority);
  const mentionsHeavyExp =
    isEntryLevel && /anos de experi|experiencia comprovada|senior|pleno/i.test(description);

  async function saveJob(overrideStatus?: JobStatus) {
    const finalStatus = overrideStatus ?? jobStatus;
    setSaving(true);
    setErrorMsg(null);
    const location = [city.trim(), model].filter(Boolean).join(' · ');

    try {
      const activeCompany = await ensureCompany();

      const payload = {
        company_id: activeCompany.id,
        company_name: activeCompany.name || 'Lumina Tech',
        company_location: activeCompany.location || '',
        company_website: activeCompany.website || '',
        title: title.trim(),
        area,
        seniority,
        work_model: model,
        location: location || 'Local não informado',
        salary_range: salaryRange.trim() || 'A combinar (informar faixa na entrevista)',
        schedule_info: scheduleInfo.trim() || 'A combinar',
        culture_summary: cultureSummary.trim(),
        nice_to_have: niceToHave.trim(),
        description: description.trim(),
        selection_stages: stages,
        status: finalStatus,
        updated_at: new Date().toISOString(),
      };

      if (id) {
        const { error } = await supabase.from('company_jobs').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('company_jobs').insert(payload);
        if (error) throw error;
      }

      setSubmitted(true);
      return true;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível salvar a vaga.');
      return false;
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void saveJob().then((saved) => {
      if (saved) navigate('/empresas/vagas');
    });
  }

  const companyDisplayName = company?.name || 'Lumina Tech';

  return (
    <CompanyShell title={id ? 'Editar vaga' : 'Criar nova vaga'} active="jobs">
      {submitted && (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 rounded-[14px] border border-[#354707]/30 bg-[#EFF5D7] px-4 py-3 flex items-center gap-2 text-sm font-bold text-[#354707]"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Vaga salva com sucesso.</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-5 rounded-[14px] border border-[#8E213C]/30 bg-[#FCE9EB] px-4 py-3 text-sm font-bold text-[#8E213C]"
        >
          {errorMsg}
        </div>
      )}

      {mentionsHeavyExp && (
        <div
          role="note"
          className="mb-5 rounded-[14px] border border-[#F47B20] bg-[#FFF4E8] px-4 py-3 text-xs font-bold text-[#251823]"
        >
          Atenção: você selecionou <strong>{seniority}</strong>, mas a descrição cita exigência de
          experiência avançada. Em vagas iniciais, prefira descrever fundamentos e o que será
          ensinado no dia a dia.
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-5">
        <section aria-labelledby="job-form-heading" className="nisia-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="job-form-heading" className="text-lg font-extrabold text-[#6B0F62]">
                Informações da vaga
              </h2>
              <p className="mt-1 text-xs text-[#57454F]">
                Clareza em status, etapas, remuneração e rotina reduz desistências antes da
                candidatura.
              </p>
            </div>

            <div className="space-y-1 min-w-[220px]">
              <label htmlFor={statusId} className="block text-[11px] font-extrabold text-[#6B0F62]">
                Situação da vaga
              </label>
              <select
                id={statusId}
                className={`nisia-input text-xs font-bold ${COMPANY_FOCUS_PLUM}`}
                value={jobStatus}
                onChange={(event) => setJobStatus(event.target.value as JobStatus)}
              >
                <option value="Ativa">Acontecendo no momento (Ativa)</option>
                <option value="Concluída">Concluída (Encerrada)</option>
                <option value="Rascunho">Rascunho</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={titleId} className="block text-xs font-extrabold text-[#251823]">
              Título da vaga
            </label>
            <input
              id={titleId}
              className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex.: Desenvolvedora Frontend Júnior"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor={areaId} className="block text-xs font-extrabold text-[#251823]">
                Área
              </label>
              <select
                id={areaId}
                className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                value={area}
                onChange={(event) => setArea(event.target.value)}
              >
                <option>Engenharia de Software</option>
                <option>Dados</option>
                <option>Produto e Design</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={seniorityId} className="block text-xs font-extrabold text-[#251823]">
                Senioridade
              </label>
              <select
                id={seniorityId}
                className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                value={seniority}
                onChange={(event) => setSeniority(event.target.value)}
              >
                {SENIORITY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor={modelId} className="block text-xs font-extrabold text-[#251823]">
                Modelo
              </label>
              <select
                id={modelId}
                className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                value={model}
                onChange={(event) => setModel(event.target.value)}
              >
                <option>Remoto</option>
                <option>Híbrido</option>
                <option>Presencial</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={cityId} className="block text-xs font-extrabold text-[#251823]">
                Cidade
              </label>
              <input
                id={cityId}
                className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="São Paulo"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor={salaryId} className="block text-xs font-extrabold text-[#251823]">
                Faixa salarial / bolsa
              </label>
              <input
                id={salaryId}
                className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                value={salaryRange}
                onChange={(event) => setSalaryRange(event.target.value)}
                placeholder="Ex.: R$ 5.500 – R$ 7.000 CLT"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={scheduleId} className="block text-xs font-extrabold text-[#251823]">
                Horário e rotina
              </label>
              <input
                id={scheduleId}
                className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                value={scheduleInfo}
                onChange={(event) => setScheduleInfo(event.target.value)}
                placeholder="Ex.: Seg a Sex · 9h–18h (flexível)"
              />
            </div>
          </div>

          <div className="rounded-[16px] border border-[#DACECA] bg-[#FAF6F0] p-4 space-y-3">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B0F62]">
                Etapas do processo seletivo (visíveis para as candidatas)
              </h3>
              <p className="text-[11px] text-[#57454F] mt-0.5">
                Defina as fases que essa vaga terá para que as inscritas acompanhem o avanço.
              </p>
            </div>

            <ol className="flex flex-wrap gap-2">
              {stages.map((stage, idx) => (
                <li
                  key={stage}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1F1F1F] bg-[#FFFDFA] px-3 py-1 text-xs font-extrabold text-[#251823]"
                >
                  <span className="text-[#6B0F62]">{idx + 1}.</span>
                  <span>{stage}</span>
                  {stages.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remover etapa ${stage}`}
                      onClick={() => removeStage(stage)}
                      className="text-[#57454F] hover:text-[#8E213C]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap gap-2">
              <input
                id={stageInputId}
                aria-label="Nova etapa do processo"
                className={`nisia-input flex-1 min-w-[200px] text-xs ${COMPANY_FOCUS_PLUM}`}
                value={newStage}
                onChange={(e) => setNewStage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addStage(newStage);
                  }
                }}
                placeholder="Ex.: Entrevista com equipe técnica"
              />
              <button
                type="button"
                onClick={() => addStage(newStage)}
                className={`nisia-btn-secondary text-xs ${COMPANY_FOCUS_PLUM}`}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Adicionar etapa</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-[#57454F]">Sugestões:</span>
              {SUGGESTED_STAGES.filter((s) => !stages.includes(s)).map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => addStage(sug)}
                  className="rounded-full border border-[#DACECA] bg-[#FFFDFA] px-2.5 py-0.5 text-[11px] font-bold text-[#57454F] hover:text-[#251823]"
                >
                  + {sug}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={descriptionId} className="block text-xs font-extrabold text-[#251823]">
              Responsabilidades e requisitos essenciais
            </label>
            <textarea
              id={descriptionId}
              className={`nisia-input min-h-32 resize-y ${COMPANY_FOCUS_PLUM}`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Descreva o que é realmente necessário para começar..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor={niceToHaveId} className="block text-xs font-extrabold text-[#251823]">
                Desejáveis / diferenciais (não eliminatórios)
              </label>
              <textarea
                id={niceToHaveId}
                className={`nisia-input min-h-24 resize-y ${COMPANY_FOCUS_PLUM}`}
                value={niceToHave}
                onChange={(event) => setNiceToHave(event.target.value)}
                placeholder="Ex.: projetos próprios, acessibilidade web..."
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={cultureId} className="block text-xs font-extrabold text-[#251823]">
                Cultura e ritmo do time
              </label>
              <textarea
                id={cultureId}
                className={`nisia-input min-h-24 resize-y ${COMPANY_FOCUS_PLUM}`}
                value={cultureSummary}
                onChange={(event) => setCultureSummary(event.target.value)}
                placeholder="Ex.: comunicação assíncrona, mentoria interna..."
              />
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <section aria-labelledby="job-preview-heading" className="nisia-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 id="job-preview-heading" className="text-sm font-extrabold text-[#6B0F62]">
                Prévia para candidatas
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold border border-[#1F1F1F] ${
                  jobStatus === 'Ativa'
                    ? 'bg-[#9CC322] text-[#251823]'
                    : jobStatus === 'Concluída'
                      ? 'bg-[#32112D] text-[#FFFDFA]'
                      : 'bg-[#FAF6F0] text-[#57454F]'
                }`}
              >
                {jobStatus === 'Ativa'
                  ? 'Acontecendo agora'
                  : jobStatus === 'Concluída'
                    ? 'Concluída'
                    : 'Rascunho'}
              </span>
            </div>

            <div className="mt-4 border-t border-[#DACECA] pt-4 space-y-2">
              <p className="text-lg font-extrabold text-[#251823]">{title || 'Título da vaga'}</p>
              <p className="text-xs text-[#57454F]">
                {companyDisplayName} · {model}
                {city.trim() ? ` · ${city.trim()}` : ''}
              </p>
              <span className="inline-block rounded-full bg-[#EFF5D7] px-2.5 py-1 text-[10px] font-extrabold text-[#354707]">
                {seniority}
              </span>
              <p className="text-xs font-bold text-[#251823] pt-1">
                {salaryRange.trim() || 'Faixa salarial não informada'}
              </p>
              <p className="text-[11px] text-[#57454F]">{scheduleInfo}</p>
              <p className="text-[11px] font-bold text-[#6B0F62] pt-1">
                {stages.length} etapas no processo seletivo
              </p>
            </div>
          </section>

          <button
            type="submit"
            disabled={saving}
            className={`nisia-btn-primary w-full disabled:opacity-50 ${COMPANY_FOCUS_PLUM}`}
          >
            <span>
              {saving
                ? 'Salvando...'
                : jobStatus === 'Concluída'
                  ? 'Salvar como concluída'
                  : id
                    ? 'Salvar alterações'
                    : 'Publicar vaga'}
            </span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>

          {jobStatus !== 'Concluída' && id && (
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                void saveJob('Concluída').then((saved) => {
                  if (saved) navigate('/empresas/vagas');
                });
              }}
              className={`nisia-btn-secondary w-full ${COMPANY_FOCUS_PLUM}`}
            >
              Encerrar e marcar como concluída
            </button>
          )}
        </aside>
      </form>
    </CompanyShell>
  );
}