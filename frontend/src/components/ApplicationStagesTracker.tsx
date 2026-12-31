import { Check, Clock, XCircle } from 'lucide-react';

interface ApplicationStagesTrackerProps {
  stages: string[];
  currentStatus: string;
  updatedAt?: string | null;
  feedbackNote?: string | null;
}

export function ApplicationStagesTracker({
  stages,
  currentStatus,
  updatedAt,
  feedbackNote,
}: ApplicationStagesTrackerProps) {
  const normalizedStages = Array.from(
    new Set(['Recebida', ...(stages.length > 0 ? stages : ['Triagem', 'Entrevista', 'Proposta'])]),
  );
  const isRejected = currentStatus === 'Recusada';
  const isApproved = currentStatus === 'Aprovada';
  const currentIdx = normalizedStages.findIndex(
    (s) => s.toLowerCase() === currentStatus.toLowerCase(),
  );

  return (
    <div className="rounded-[16px] border border-[#DACECA] bg-[#FAF6F0] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#6B0F62]">
          Etapas do processo seletivo
        </span>
        {updatedAt && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#57454F]">
            <Clock className="w-3 h-3" aria-hidden="true" />
            Atualizado em {new Date(updatedAt).toLocaleDateString('pt-BR')}
          </span>
        )}
      </div>

      <ol className="flex flex-wrap items-center gap-2">
        {normalizedStages.map((stage, idx) => {
          const done = isApproved || (currentIdx >= 0 && idx < currentIdx);
          const active = !isRejected && !isApproved && idx === currentIdx;

          return (
            <li
              key={stage}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold border ${
                done
                  ? 'bg-[#EFF5D7] border-[#354707]/30 text-[#354707]'
                  : active
                    ? 'bg-[#6B0F62] border-[#1F1F1F] text-[#FFFDFA]'
                    : 'bg-[#FFFDFA] border-[#DACECA] text-[#57454F]'
              }`}
            >
              {done && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>
                {idx + 1}. {stage}
              </span>
            </li>
          );
        })}

        {isApproved && (
          <li className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold bg-[#9CC322] border border-[#1F1F1F] text-[#251823]">
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Aprovada</span>
          </li>
        )}

        {isRejected && (
          <li className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold bg-[#FCE9EB] border border-[#8E213C]/40 text-[#8E213C]">
            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Processo encerrado nesta etapa</span>
          </li>
        )}
      </ol>

      {isRejected && feedbackNote && (
        <p className="text-xs text-[#251823] bg-[#FFFDFA] border border-[#DACECA] rounded-[10px] p-3">
          <strong>Retorno da empresa:</strong> {feedbackNote}
        </p>
      )}
    </div>
  );
}