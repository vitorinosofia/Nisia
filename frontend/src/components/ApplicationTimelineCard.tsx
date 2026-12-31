import { Calendar, CheckCircle2, Clock, Sparkles, XCircle } from 'lucide-react';

export interface StageHistoryEntry {
  stage: string;
  at: string;
}

export interface StageScheduleItem {
  stage: string;
  expectedDate?: string;
}

export interface StageAssessmentConfig {
  enabled: boolean;
  title: string;
  url: string;
}

interface ApplicationTimelineCardProps {
  stages: string[];
  stageSchedule?: StageScheduleItem[];
  currentStatus: string;
  appliedAt: string;
  updatedAt?: string | null;
  stageHistory?: StageHistoryEntry[];
  feedbackNote?: string | null;
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatShortDate(raw?: string): string {
  if (!raw) return '';
  const d = new Date(`${raw}T12:00:00`);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export function ApplicationTimelineCard({
  stages,
  stageSchedule = [],
  currentStatus,
  appliedAt,
  updatedAt,
  stageHistory = [],
  feedbackNote,
}: ApplicationTimelineCardProps) {
  const orderedStages = Array.from(
    new Set([
      'Recebida',
      ...(stages.length > 0 ? stages : ['Triagem de perfil', 'Entrevista', 'Proposta']),
    ]),
  );

  const historyByStage = new Map<string, string>();
  historyByStage.set('recebida', appliedAt);
  for (const item of stageHistory) {
    if (item?.stage && item?.at) {
      historyByStage.set(item.stage.trim().toLowerCase(), item.at);
    }
  }

  const scheduleByStage = new Map<string, string>();
  for (const item of stageSchedule) {
    if (item?.stage && item?.expectedDate) {
      scheduleByStage.set(item.stage.trim().toLowerCase(), item.expectedDate);
    }
  }

  const isRejected = currentStatus === 'Recusada';
  const isApproved = currentStatus === 'Aprovada';
  const currentIndex = orderedStages.findIndex(
    (s) => s.trim().toLowerCase() === currentStatus.trim().toLowerCase(),
  );

  return (
    <section
      aria-labelledby="timeline-heading"
      className="mt-5 rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] overflow-hidden"
    >
      <div className="bg-[#F4E7F1] border-b border-[#1F1F1F] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <span
          id="timeline-heading"
          className="text-xs font-extrabold uppercase tracking-wider text-[#6B0F62] inline-flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Acompanhamento do processo seletivo</span>
        </span>
        <span className="text-[11px] font-bold text-[#57454F]">
          Inscrita em {formatDateTime(appliedAt)}
        </span>
      </div>

      <div className="p-5 space-y-4">
        <ol className="relative border-l-2 border-[#DACECA] ml-3 space-y-4">
          {orderedStages.map((stageName, idx) => {
            const key = stageName.trim().toLowerCase();
            const recordedAt = historyByStage.get(key);
            const expectedDate = scheduleByStage.get(key);
            const isCompleted =
              isApproved || Boolean(recordedAt && idx < currentIndex) || idx === 0;
            const isCurrent = !isRejected && !isApproved && idx === currentIndex;

            return (
              <li key={stageName} className="pl-5 relative">
                <span
                  aria-hidden="true"
                  className={`w-4 h-4 rounded-full border border-[#1F1F1F] absolute -left-[9px] top-0.5 flex items-center justify-center ${
                    isCurrent
                      ? 'bg-[#6B0F62]'
                      : isCompleted
                        ? 'bg-[#9CC322]'
                        : 'bg-[#FAF6F0]'
                  }`}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#251823]">
                      {idx + 1}. {stageName}
                    </span>
                    {isCurrent && (
                      <span className="rounded-full bg-[#6B0F62] px-2.5 py-0.5 text-[10px] font-extrabold text-[#FFFDFA]">
                        Etapa atual
                      </span>
                    )}
                    {isCompleted && !isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF5D7] px-2 py-0.5 text-[10px] font-extrabold text-[#354707]">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        Concluída
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] font-bold text-[#57454F] inline-flex items-center gap-1">
                    {recordedAt ? (
                      <>
                        <Calendar className="w-3 h-3 text-[#354707]" aria-hidden="true" />
                        <span>Registrada em {formatDateTime(recordedAt)}</span>
                      </>
                    ) : expectedDate ? (
                      <>
                        <Clock className="w-3 h-3 text-[#6B0F62]" aria-hidden="true" />
                        <span>Previsão: {formatShortDate(expectedDate)}</span>
                      </>
                    ) : (
                      <span>Aguardando movimentação do RH</span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}

          {isApproved && (
            <li className="pl-5 relative">
              <span
                aria-hidden="true"
                className="w-4 h-4 rounded-full border border-[#1F1F1F] bg-[#9CC322] absolute -left-[9px] top-0.5"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[#354707]">
                  Aprovada no processo seletivo
                </span>
                {updatedAt && (
                  <span className="text-[11px] font-bold text-[#57454F]">
                    Atualizado em {formatDateTime(updatedAt)}
                  </span>
                )}
              </div>
            </li>
          )}

          {isRejected && (
            <li className="pl-5 relative">
              <span
                aria-hidden="true"
                className="w-4 h-4 rounded-full border border-[#1F1F1F] bg-[#FCE9EB] absolute -left-[9px] top-0.5"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#8E213C]">
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    Processo encerrado nesta etapa
                  </span>
                  {updatedAt && (
                    <span className="text-[11px] font-bold text-[#57454F]">
                      Atualizado em {formatDateTime(updatedAt)}
                    </span>
                  )}
                </div>
                {feedbackNote && (
                  <p className="text-xs text-[#251823] bg-[#FAF6F0] border border-[#DACECA] rounded-[10px] p-3 mt-1">
                    <strong>Retorno da empresa:</strong> {feedbackNote}
                  </p>
                )}
              </div>
            </li>
          )}
        </ol>
      </div>
    </section>
  );
}