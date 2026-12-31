import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FileText,
  Heart,
  Mail,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { COMPANY_FOCUS_PLUM, CompanyShell } from '../../components/CompanyShell';
import { TALENTS } from '../../data/companyTalents';

const SAVED_TALENTS_KEY = 'nisia_saved_talents_v1';

export function CompanyTalentProfile() {
  const { id } = useParams();
  const talent = TALENTS.find((item) => item.id === id) ?? TALENTS[0];

  const [saved, setSaved] = useState(false);
  const [showReasons, setShowReasons] = useState(true);
  const [showResume, setShowResume] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_TALENTS_KEY);
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      setSaved(Array.isArray(list) && list.includes(talent.id));
    } catch {
      setSaved(false);
    }
  }, [talent.id]);

  function handleToggleSave() {
    setSaved((prev) => {
      const next = !prev;
      try {
        const raw = localStorage.getItem(SAVED_TALENTS_KEY);
        const current = raw ? (JSON.parse(raw) as string[]) : [];
        const updated = next
          ? Array.from(new Set([...current, talent.id]))
          : current.filter((item) => item !== talent.id);
        localStorage.setItem(SAVED_TALENTS_KEY, JSON.stringify(updated));
      } catch {
        // ignora falha de storage
      }
      return next;
    });
  }

  const reasons = [
    `Competências principais alinhadas: ${talent.skills.slice(0, 3).join(', ')}.`,
    `Senioridade compatível com o nível ${talent.level}.`,
    `Localização e disponibilidade em ${talent.location}.`,
  ];

  const resumeText =
    (talent as { resumeText?: string }).resumeText ??
    `${talent.name} — ${talent.role} (${talent.level})\nLocalização: ${talent.location}\nExperiência: ${talent.experience}\nCompetências: ${talent.skills.join(', ')}`;

  return (
    <CompanyShell title="Perfil da candidata" active="talents">
      <Link
        to="/empresas/talentos"
        className={`inline-flex items-center gap-2 text-xs font-extrabold mb-5 text-[#57454F] hover:text-[#251823] rounded-[6px] ${COMPANY_FOCUS_PLUM}`}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Voltar aos talentos</span>
      </Link>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5">
        <section aria-labelledby="talent-profile-name" className="nisia-card p-6">
          <div className="flex flex-col sm:flex-row gap-5 sm:items-center">
            <div className="w-20 h-20 rounded-full bg-[#F4E7F1] border border-[#1F1F1F] flex items-center justify-center text-2xl font-extrabold text-[#6B0F62] shrink-0">
              {talent.initials}
            </div>
            <div className="flex-1">
              <h2 id="talent-profile-name" className="text-2xl font-extrabold text-[#251823]">
                {talent.name}
              </h2>
              <p className="text-sm font-bold text-[#57454F]">
                {talent.role} · {talent.level}
              </p>
              <p className="mt-2 text-xs text-[#57454F] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{talent.location}</span>
              </p>
            </div>
            <div className="rounded-[14px] bg-[#EFF5D7] border border-[#354707]/20 px-4 py-3 text-center">
              <p className="text-2xl font-extrabold text-[#354707]">{talent.match}%</p>
              <p className="text-[10px] font-extrabold uppercase text-[#354707]">
                Compatibilidade
              </p>
            </div>
          </div>

          <div className="mt-7 border-t border-[#DACECA] pt-6">
            <h3 className="text-sm font-extrabold text-[#251823]">Resumo profissional</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#57454F]">
              Profissional com {talent.experience} de experiência, foco em entregar produtos
              acessíveis, colaborativos e com impacto para pessoas e negócios.
            </p>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-extrabold text-[#251823]">Competências</h3>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Lista de competências">
              {talent.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full bg-[#FAF6F0] border border-[#DACECA] px-3 py-1.5 text-xs font-bold text-[#251823]"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-[#DACECA] pt-6">
            <button
              type="button"
              aria-expanded={showResume}
              onClick={() => setShowResume((prev) => !prev)}
              className={`inline-flex items-center gap-2 text-sm font-extrabold text-[#6B0F62] hover:underline rounded-[6px] ${COMPANY_FOCUS_PLUM}`}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>{showResume ? 'Ocultar currículo' : 'Ver currículo da candidata'}</span>
              {showResume ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            {showResume && (
              <div className="mt-3 rounded-[14px] border border-[#DACECA] bg-[#FAF6F0] p-4">
                <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-[#251823]">
                  {resumeText}
                </pre>
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <section aria-label="Ações de contato" className="nisia-card p-5">
            <h3 className="text-sm font-extrabold text-[#251823]">Contato</h3>
            <Link
              to={`/empresas/talentos/${talent.id}/mensagem`}
              className={`nisia-btn-primary w-full mt-4 ${COMPANY_FOCUS_PLUM}`}
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Iniciar conversa</span>
            </Link>
            <button
              type="button"
              aria-pressed={saved}
              onClick={handleToggleSave}
              className={`nisia-btn-secondary w-full mt-2 ${COMPANY_FOCUS_PLUM}`}
            >
              <Heart
                className={`w-4 h-4 ${saved ? 'fill-[#F78AD0] text-[#1F1F1F]' : ''}`}
                aria-hidden="true"
              />
              <span>{saved ? 'Perfil salvo' : 'Salvar perfil'}</span>
            </button>
          </section>

          <section className="rounded-[16px] bg-[#F4E7F1] border border-[#DACECA] p-5">
            <button
              type="button"
              aria-expanded={showReasons}
              onClick={() => setShowReasons((prev) => !prev)}
              className={`w-full flex items-center justify-between gap-2 text-left rounded-[8px] ${COMPANY_FOCUS_PLUM}`}
            >
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#251823]">
                <Sparkles className="w-5 h-5 text-[#6B0F62]" aria-hidden="true" />
                <span>Por que ela combina?</span>
              </span>
              {showReasons ? (
                <ChevronUp className="w-4 h-4 text-[#6B0F62]" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#6B0F62]" aria-hidden="true" />
              )}
            </button>

            <p className="mt-2 text-xs leading-relaxed text-[#57454F]">
              Baseado na última análise de compatibilidade.
            </p>

            {showReasons && (
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#251823]">
                {reasons.map((reason) => (
                  <li key={reason}>• {reason}</li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </CompanyShell>
  );
}