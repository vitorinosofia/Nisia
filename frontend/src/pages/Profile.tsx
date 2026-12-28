import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Check,
  FileText,
  Link2,
  LogOut,
  Pencil,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { saveProfileAndResume, type ResumeSourceMode } from '../lib/resumeProfile';

interface ProfileData {
  full_name: string;
  target_role: string;
  current_level: string;
  linkedin_url: string;
  active_resume_id: string | null;
}

interface SavedResumeItem {
  id: string;
  file_name: string;
  file_path: string;
  created_at: string;
}

const LEVELS = ['Estágio / Transição', 'Júnior', 'Pleno', 'Sênior'];

export function Perfil() {
  const navigate = useNavigate();

  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState<ProfileData>({
    full_name: '',
    target_role: '',
    current_level: 'Júnior',
    linkedin_url: '',
    active_resume_id: null,
  });

  const [resumes, setResumes] = useState<SavedResumeItem[]>([]);
  const [resumeMode, setResumeMode] = useState<ResumeSourceMode>('pdf');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [builderTitle, setBuilderTitle] = useState('Currículo Base — nísia');
  const [builderText, setBuilderText] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function loadAccount() {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      navigate('/entrar', { replace: true });
      return;
    }

    setUserId(user.id);
    setUserEmail(user.email ?? '');

    const metadataFullName =
      (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined) ||
      null;

    if (metadataFullName) {
      await supabase.from('profiles').upsert(
        {
          id: user.id,
          full_name: metadataFullName,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' },
      );
    }

    const [{ data: profileRow }, { data: resumeRows }] = await Promise.all([
      supabase
        .from('profiles')
        .select('full_name, target_role, current_level, linkedin_url, active_resume_id')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('resumes')
        .select('id, file_name, file_path, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    setProfile({
      full_name:
        profileRow?.full_name ||
        (user.user_metadata?.full_name as string | undefined) ||
        'Usuária nísia',
      target_role: profileRow?.target_role || '',
      current_level: profileRow?.current_level || 'Júnior',
      linkedin_url: profileRow?.linkedin_url || '',
      active_resume_id: profileRow?.active_resume_id || null,
    });

    setResumes(resumeRows ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void loadAccount();
  }, []);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setFeedback(null);
    setErrorMsg(null);

    const { error } = await supabase.from('profiles').upsert(
      {
        id: userId,
        full_name: profile.full_name.trim() || null,
        target_role: profile.target_role.trim() || null,
        current_level: profile.current_level || 'Júnior',
        linkedin_url: profile.linkedin_url.trim() || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    );

    setSaving(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setEditing(false);
    setFeedback('Dados do perfil atualizados.');
  }

  async function handleSaveResume(e: FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setFeedback(null);
    setErrorMsg(null);

    try {
      await saveProfileAndResume({
        userId,
        fullName: profile.full_name,
        targetRole: profile.target_role,
        linkedinUrl: profile.linkedin_url,
        mode: resumeMode,
        pdfFile,
        builderTitle,
        builderText,
      });

      setPdfFile(null);
      setBuilderText('');
      await loadAccount();
      setFeedback('Currículo e preferências salvos no seu perfil.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao salvar currículo.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveResume(item: SavedResumeItem) {
    if (!userId) return;
    setFeedback(null);
    setErrorMsg(null);

    if (item.file_path && !item.file_path.endsWith('.txt')) {
      await supabase.storage.from('resumes').remove([item.file_path]);
    }
    const { error } = await supabase.from('resumes').delete().eq('id', item.id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    if (profile.active_resume_id === item.id) {
      await supabase
        .from('profiles')
        .update({ active_resume_id: null })
        .eq('id', userId);
    }

    await loadAccount();
    setFeedback('Currículo removido da sua conta.');
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate('/entrar');
  }

  if (loading) {
    return (
      <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 py-10 space-y-6">
        <div className="h-10 w-64 rounded-xl bg-[#FFFDFA] border border-[#DACECA] animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 rounded-[20px] bg-[#FFFDFA] border border-[#DACECA] animate-pulse" />
          <div className="h-64 rounded-[20px] bg-[#FFFDFA] border border-[#DACECA] animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 py-6 sm:py-10 space-y-8">
      {/* Cabeçalho idêntico ao print Dados do perfil */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#6B0F62] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Perfil e privacidade</span>
          </Link>

          <h1 className="text-[36px] sm:text-[48px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em]">
            Dados do perfil
          </h1>

          <p className="text-[14px] text-[#57454F]">
            Consulte os dados da sua conta e suas preferências profissionais.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="nisia-btn-secondary"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{editing ? 'Cancelar edição' : 'Editar dados'}</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[44px] px-4 rounded-full border border-[#DACECA] bg-[#FFFDFA] text-[13px] font-bold text-[#57454F] hover:text-[#8E213C] inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair</span>
          </button>
        </div>
      </header>

      {feedback && (
        <div className="rounded-[14px] bg-[#EFF5D7] border border-[#354707]/25 px-4 py-3 text-[13px] font-bold text-[#354707] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-[14px] bg-[#FCE9EB] border border-[#8E213C]/25 px-4 py-3 text-[13px] font-bold text-[#8E213C]"
        >
          {errorMsg}
        </div>
      )}

      {/* Dois cartões principais idênticos ao print */}
      <form onSubmit={handleSaveProfile} className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {/* Cartão 1: Dados pessoais */}
          <section className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-6 sm:p-7 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-[10px] bg-[#F78AD0] border border-[#1F1F1F]/20 inline-flex items-center justify-center text-[#6B0F62]">
                  <User className="w-4 h-4" />
                </span>
                <h2 className="text-[20px] font-extrabold text-[#251823]">
                  Dados pessoais
                </h2>
              </div>
              <p className="text-[13px] text-[#57454F]">
                Informações usadas para identificar sua conta.
              </p>
            </div>

            <div className="border-t border-[#DACECA] pt-4 space-y-4">
              <div>
                <p className="text-[12px] text-[#57454F]">Nome completo</p>
                {editing ? (
                  <input
                    type="text"
                    value={profile.full_name}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                    className="nisia-input mt-1 text-[14px]"
                  />
                ) : (
                  <p className="text-[15px] font-extrabold text-[#251823] mt-0.5">
                    {profile.full_name}
                  </p>
                )}
              </div>

              <div className="border-t border-[#DACECA] pt-4">
                <p className="text-[12px] text-[#57454F]">E-mail</p>
                <p className="text-[15px] font-extrabold text-[#251823] mt-0.5">
                  {userEmail}
                </p>
              </div>
            </div>
          </section>

          {/* Cartão 2: Preferências profissionais */}
          <section className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-6 sm:p-7 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-[10px] bg-[#E8D5E6] border border-[#1F1F1F]/20 inline-flex items-center justify-center text-[#6B0F62]">
                  <Briefcase className="w-4 h-4" />
                </span>
                <h2 className="text-[20px] font-extrabold text-[#251823]">
                  Preferências profissionais
                </h2>
              </div>
              <p className="text-[13px] text-[#57454F]">
                Suas escolhas ajudam a personalizar as recomendações.
              </p>
            </div>

            <div className="border-t border-[#DACECA] pt-4 space-y-4">
              <div>
                <p className="text-[12px] text-[#57454F]">Área de interesse</p>
                {editing ? (
                  <input
                    type="text"
                    value={profile.target_role}
                    onChange={(e) => setProfile({ ...profile, target_role: e.target.value })}
                    placeholder="Ex.: Front-end Júnior, QA, Dados, Gestão"
                    className="nisia-input mt-1 text-[14px]"
                  />
                ) : (
                  <p className="text-[15px] font-extrabold text-[#251823] mt-0.5">
                    {profile.target_role || 'Ainda não definida'}
                  </p>
                )}
              </div>

              <div className="border-t border-[#DACECA] pt-4">
                <p className="text-[12px] text-[#57454F]">Nível atual</p>
                {editing ? (
                  <select
                    value={profile.current_level}
                    onChange={(e) => setProfile({ ...profile, current_level: e.target.value })}
                    className="nisia-input mt-1 text-[14px]"
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-[15px] font-extrabold text-[#251823] mt-0.5">
                    {profile.current_level}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        {editing && (
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="nisia-btn-primary">
              {saving ? 'Salvando...' : 'Salvar alterações do perfil'}
            </button>
          </div>
        )}
      </form>

      {/* Bloco de Currículo & LinkedIn vinculado à conta (alimenta Análise e Vagas) */}
      <section className="bg-[#FFFDFA] border border-[#DACECA] rounded-[20px] p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-extrabold text-[#251823]">
              Currículo e LinkedIn da conta
            </h2>
            <p className="text-[13px] text-[#57454F]">
              Deixe seu currículo salvo aqui para usar direto na análise de compatibilidade e direcionar suas vagas.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/vagas"
              state={profile.target_role ? { suggestedRole: profile.target_role } : undefined}
              className="nisia-btn-secondary"
            >
              <span>Ver vagas para meu perfil</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link to="/analise" className="nisia-btn-primary">
              <span>Ir para análise</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {resumes.length > 0 && (
          <div className="space-y-2">
            <p className="text-[12px] font-extrabold text-[#57454F]">Currículos salvos</p>
            {resumes.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-[14px] bg-[#FAF6F0] border border-[#DACECA] px-4 py-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#6B0F62] shrink-0" />
                  <span className="text-[13px] font-bold text-[#251823] truncate">
                    {r.file_name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveResume(r)}
                  className="text-[12px] font-bold text-[#8E213C] hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remover arquivo</span>
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSaveResume} className="border-t border-[#DACECA] pt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setResumeMode('pdf')}
              className={`p-3 rounded-[12px] border text-left text-xs font-bold flex items-center gap-2 ${
                resumeMode === 'pdf'
                  ? 'border-[#6B0F62] bg-[#F4E7F1] text-[#6B0F62]'
                  : 'border-[#DACECA] bg-[#FFFDFA] text-[#251823]'
              }`}
            >
              <Upload className="w-4 h-4 shrink-0" />
              Enviar PDF
            </button>

            <button
              type="button"
              onClick={() => setResumeMode('linkedin')}
              className={`p-3 rounded-[12px] border text-left text-xs font-bold flex items-center gap-2 ${
                resumeMode === 'linkedin'
                  ? 'border-[#6B0F62] bg-[#F4E7F1] text-[#6B0F62]'
                  : 'border-[#DACECA] bg-[#FFFDFA] text-[#251823]'
              }`}
            >
              <Link2 className="w-4 h-4 shrink-0" />
              Link do LinkedIn
            </button>

            <button
              type="button"
              onClick={() => setResumeMode('builder')}
              className={`p-3 rounded-[12px] border text-left text-xs font-bold flex items-center gap-2 ${
                resumeMode === 'builder'
                  ? 'border-[#6B0F62] bg-[#F4E7F1] text-[#6B0F62]'
                  : 'border-[#DACECA] bg-[#FFFDFA] text-[#251823]'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              Montar currículo aqui
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-[12px] font-extrabold text-[#251823]">
              URL do LinkedIn (vínculo no perfil)
            </span>
            <input
              type="url"
              value={profile.linkedin_url}
              onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
              placeholder="https://www.linkedin.com/in/seu-perfil"
              className="nisia-input text-[13px]"
            />
          </label>

          {resumeMode === 'pdf' && (
            <label className="block space-y-1">
              <span className="text-[12px] font-extrabold text-[#251823]">
                Arquivo PDF (currículo ou PDF exportado do LinkedIn)
              </span>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                className="nisia-input text-[13px]"
              />
            </label>
          )}

          {resumeMode === 'builder' && (
            <div className="space-y-3 rounded-[14px] bg-[#FAF6F0] border border-[#DACECA] p-4">
              <label className="block space-y-1">
                <span className="text-[12px] font-extrabold text-[#251823]">
                  Título do currículo
                </span>
                <input
                  type="text"
                  value={builderTitle}
                  onChange={(e) => setBuilderTitle(e.target.value)}
                  className="nisia-input text-[13px]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-extrabold text-[#251823]">
                  Resumo, experiências e habilidades
                </span>
                <textarea
                  rows={4}
                  value={builderText}
                  onChange={(e) => setBuilderText(e.target.value)}
                  placeholder="Escreva suas experiências, cursos e ferramentas..."
                  className="nisia-input text-[13px]"
                />
              </label>
            </div>
          )}

          <button type="submit" disabled={saving} className="nisia-btn-primary">
            {saving ? 'Salvando...' : 'Salvar currículo no perfil'}
          </button>
        </form>
      </section>
    </div>
  );
}