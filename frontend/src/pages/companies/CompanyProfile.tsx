import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  Check,
  Globe,
  MapPin,
  Pencil,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { COMPANY_FOCUS_PLUM, CompanyShell } from '../../components/CompanyShell';
import { supabase } from '../../lib/supabase';

interface CompanyProfileData {
  name: string;
  tagline: string;
  about: string;
  sector: string;
  size: string;
  location: string;
  website: string;
  cultureHighlights: string[];
  hiringAreas: string[];
}

const INITIAL_PROFILE: CompanyProfileData = {
  name: 'Lumina Tech',
  tagline: 'Produtos digitais acessíveis com foco em impacto real e equipes diversas.',
  about:
    'A Lumina Tech desenvolve plataformas web e de dados para pequenas e médias empresas. Priorizamos processos seletivos transparentes, critérios objetivos por competência, remuneração clara e acompanhamento de onboarding para pessoas em início ou transição de carreira.',
  sector: 'Tecnologia e Produto Digital',
  size: '51–200 pessoas',
  location: 'São Paulo · Híbrido e Remoto',
  website: 'https://luminatech.exemplo.com',
  cultureHighlights: [
    'Entrevistas estruturadas com rubrica pública',
    'Mentoria interna nos primeiros 90 dias',
    'Política de flexibilidade e saúde mental',
  ],
  hiringAreas: ['Frontend', 'Dados & BI', 'Product Design', 'Engenharia de Software'],
};

export function CompanyProfile() {
  const [profile, setProfile] = useState<CompanyProfileData>(INITIAL_PROFILE);
  const [draft, setDraft] = useState<CompanyProfileData>(INITIAL_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      const { data } = await supabase
        .from('companies')
        .select('*')
        .eq('owner_id', auth.user.id)
        .maybeSingle();
      if (!data) return;
      const mapped: CompanyProfileData = {
        name: data.name || INITIAL_PROFILE.name,
        tagline: data.tagline || INITIAL_PROFILE.tagline,
        about: data.about || INITIAL_PROFILE.about,
        sector: data.sector || INITIAL_PROFILE.sector,
        size: data.size || INITIAL_PROFILE.size,
        location: data.location || INITIAL_PROFILE.location,
        website: data.website || INITIAL_PROFILE.website,
        cultureHighlights: Array.isArray(data.culture_highlights) ? data.culture_highlights : INITIAL_PROFILE.cultureHighlights,
        hiringAreas: Array.isArray(data.hiring_areas) ? data.hiring_areas : INITIAL_PROFILE.hiringAreas,
      };
      setProfile(mapped);
      setDraft(mapped);
    })();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const savedProfile = {
      ...draft,
      name: draft.name.trim() || INITIAL_PROFILE.name,
      tagline: draft.tagline.trim() || INITIAL_PROFILE.tagline,
      about: draft.about.trim() || INITIAL_PROFILE.about,
    };
    setProfile(savedProfile);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        await supabase.from('companies').upsert({
          owner_id: auth.user.id,
          name: savedProfile.name,
          tagline: savedProfile.tagline,
          about: savedProfile.about,
          sector: savedProfile.sector,
          size: savedProfile.size,
          location: savedProfile.location,
          website: savedProfile.website,
          culture_highlights: savedProfile.cultureHighlights,
          hiring_areas: savedProfile.hiringAreas,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'owner_id' });
      }
    } catch {
      // Mantém a edição visível mesmo sem conexão momentânea.
    }
    setIsEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  }

  function handleCancel() {
    setDraft(profile);
    setIsEditing(false);
  }

  return (
    <CompanyShell title="Perfil da empresa" active="profile">
      <div className="space-y-6">
        {/* Cabeçalho editorial do perfil */}
        <section className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]">
          <div className="bg-[#6B0F62] border-b border-[#1F1F1F] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-[14px] bg-[#F78AD0] border border-[#1F1F1F] flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6 text-[#1F1F1F]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.09em] text-[#F78AD0]">
                  Conta empresarial verificada
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#FFFDFA] truncate">
                  {profile.name}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(profile);
                    setIsEditing(true);
                  }}
                  className={`bg-[#9CC322] text-[#1F1F1F] border border-[#1F1F1F] rounded-full px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 hover:opacity-95 ${COMPANY_FOCUS_PLUM}`}
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Editar dados</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCancel}
                  className={`bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] rounded-full px-4 py-2 text-xs font-extrabold hover:bg-[#FAF6F0] ${COMPANY_FOCUS_PLUM}`}
                >
                  Cancelar
                </button>
              )}

              <Link
                to="/empresas/vagas/nova"
                className={`bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] rounded-full px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1 hover:bg-[#FAF6F0] ${COMPANY_FOCUS_PLUM}`}
              >
                <span>Publicar vaga</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {savedNotice && (
              <p
                role="status"
                className="rounded-[12px] border border-[#1F1F1F] bg-[#EFF5D7] px-4 py-2.5 text-xs font-extrabold text-[#251823] inline-flex items-center gap-2"
              >
                <Check className="w-4 h-4 text-[#354707]" aria-hidden="true" />
                <span>Informações do perfil atualizadas.</span>
              </p>
            )}

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1 text-xs font-extrabold text-[#251823]">
                    Nome da empresa
                    <input
                      type="text"
                      required
                      value={draft.name}
                      onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                      className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                    />
                  </label>

                  <label className="block space-y-1 text-xs font-extrabold text-[#251823]">
                    Segmento
                    <input
                      type="text"
                      value={draft.sector}
                      onChange={(e) => setDraft((prev) => ({ ...prev, sector: e.target.value }))}
                      className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                    />
                  </label>
                </div>

                <label className="block space-y-1 text-xs font-extrabold text-[#251823]">
                  Frase de apresentação
                  <input
                    type="text"
                    value={draft.tagline}
                    onChange={(e) => setDraft((prev) => ({ ...prev, tagline: e.target.value }))}
                    className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                  />
                </label>

                <label className="block space-y-1 text-xs font-extrabold text-[#251823]">
                  Sobre a empresa (missão, cultura e como contratam)
                  <textarea
                    rows={4}
                    value={draft.about}
                    onChange={(e) => setDraft((prev) => ({ ...prev, about: e.target.value }))}
                    className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1 text-xs font-extrabold text-[#251823]">
                    Porte
                    <input
                      type="text"
                      value={draft.size}
                      onChange={(e) => setDraft((prev) => ({ ...prev, size: e.target.value }))}
                      className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                    />
                  </label>

                  <label className="block space-y-1 text-xs font-extrabold text-[#251823]">
                    Localização / modelo
                    <input
                      type="text"
                      value={draft.location}
                      onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
                      className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                    />
                  </label>

                  <label className="block space-y-1 text-xs font-extrabold text-[#251823]">
                    Site institucional
                    <input
                      type="url"
                      value={draft.website}
                      onChange={(e) => setDraft((prev) => ({ ...prev, website: e.target.value }))}
                      className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className={`nisia-btn-primary ${COMPANY_FOCUS_PLUM}`}
                  >
                    Salvar alterações
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className={`nisia-btn-secondary ${COMPANY_FOCUS_PLUM}`}
                  >
                    Descartar
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p className="text-base sm:text-lg font-extrabold text-[#251823]">
                  {profile.tagline}
                </p>
                <p className="text-sm leading-relaxed text-[#57454F]">{profile.about}</p>

                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-[14px] border border-[#1F1F1F] bg-[#FAF6F0] p-3.5">
                    <dt className="text-[11px] font-extrabold uppercase tracking-wider text-[#57454F]">
                      Segmento e porte
                    </dt>
                    <dd className="mt-1 text-sm font-extrabold text-[#251823]">
                      {profile.sector} · {profile.size}
                    </dd>
                  </div>

                  <div className="rounded-[14px] border border-[#1F1F1F] bg-[#FAF6F0] p-3.5">
                    <dt className="text-[11px] font-extrabold uppercase tracking-wider text-[#57454F] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Localização</span>
                    </dt>
                    <dd className="mt-1 text-sm font-extrabold text-[#251823]">
                      {profile.location}
                    </dd>
                  </div>

                  <div className="rounded-[14px] border border-[#1F1F1F] bg-[#FAF6F0] p-3.5">
                    <dt className="text-[11px] font-extrabold uppercase tracking-wider text-[#57454F] inline-flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Site</span>
                    </dt>
                    <dd className="mt-1 text-sm font-extrabold text-[#6B0F62] truncate">
                      <a
                        href={profile.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`hover:underline ${COMPANY_FOCUS_PLUM}`}
                      >
                        {profile.website.replace(/^https?:\/\//, '')}
                      </a>
                    </dd>
                  </div>
                </dl>
              </>
            )}
          </div>
        </section>

        {/* Cultura e áreas em destaque */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]">
            <div className="bg-[#9CC322] border-b border-[#1F1F1F] px-5 py-3.5 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1F1F1F]" aria-hidden="true" />
              <h3 className="text-base font-extrabold text-[#1F1F1F]">
                Compromissos e cultura
              </h3>
            </div>
            <ul className="p-5 space-y-2.5">
              {profile.cultureHighlights.map((item) => (
                <li
                  key={item}
                  className="rounded-[12px] border border-[#1F1F1F] bg-[#FAF6F0] px-4 py-3 text-sm font-bold text-[#251823]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]">
            <div className="bg-[#F47B20] border-b border-[#1F1F1F] px-5 py-3.5 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1F1F1F]" aria-hidden="true" />
              <h3 className="text-base font-extrabold text-[#1F1F1F]">
                Áreas de contratação
              </h3>
            </div>
            <div className="p-5 flex flex-wrap gap-2">
              {profile.hiringAreas.map((area) => (
                <span
                  key={area}
                  className="rounded-full border border-[#1F1F1F] bg-[#F78AD0]/35 px-3.5 py-1.5 text-xs font-extrabold text-[#251823]"
                >
                  {area}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </CompanyShell>
  );
}