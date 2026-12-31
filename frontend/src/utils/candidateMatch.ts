export interface JobMatchContext {
  title: string;
  area?: string | null;
  seniority?: string | null;
  location?: string | null;
  workModel?: string | null;
  description?: string | null;
}

export interface CandidateMatchContext {
  name: string;
  level?: string | null;
  headline?: string | null;
  location?: string | null;
  skills: string[];
  resumeText?: string | null;
}

export interface CultureContext {
  completedTracksCount?: number;
  hasPortfolioOrLinkedin?: boolean;
  message?: string | null;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function buildMatchSummary(
  job: JobMatchContext,
  candidate: CandidateMatchContext,
  culture?: CultureContext,
) {
  const jobText = normalize(
    [job.title, job.area, job.seniority, job.location, job.workModel, job.description]
      .filter(Boolean)
      .join(' '),
  );
  const candidateText = normalize(
    [
      candidate.headline,
      candidate.level,
      candidate.location,
      candidate.resumeText,
      candidate.skills.join(' '),
      culture?.message,
    ]
      .filter(Boolean)
      .join(' '),
  );

  const matchedSkills = candidate.skills.filter((skill) => {
    const norm = normalize(skill);
    return norm.length >= 2 && jobText.includes(norm);
  });

  const highlights: string[] = [];
  const gaps: string[] = [];
  const cultureSignals: string[] = [];

  if (matchedSkills.length > 0) {
    highlights.push(`domínio em ${matchedSkills.slice(0, 4).join(', ')}`);
  }
  if (job.area && candidateText.includes(normalize(job.area))) {
    highlights.push(`atuação na área de ${job.area}`);
  }
  if (job.seniority && candidate.level) {
    const sameLevel =
      normalize(candidate.level).includes(normalize(job.seniority)) ||
      normalize(job.seniority).includes(normalize(candidate.level));
    if (sameLevel) {
      highlights.push(`nível ${candidate.level}`);
    } else {
      gaps.push(`vaga pede ${job.seniority} e o perfil consta como ${candidate.level}`);
    }
  }
  if (
    job.location &&
    candidate.location &&
    normalize(candidate.location).includes(normalize(job.location))
  ) {
    highlights.push(`base em ${job.location}`);
  }

  if ((culture?.completedTracksCount ?? 0) > 0) {
    cultureSignals.push(
      `Ritmo de aprendizado: ${culture?.completedTracksCount} trilha(s) concluída(s) na plataforma`,
    );
  }
  if (culture?.hasPortfolioOrLinkedin) {
    cultureSignals.push('Transparência e repertório: portfólio ou LinkedIn compartilhado');
  }
  if (culture?.message?.trim()) {
    cultureSignals.push('Iniciativa: enviou mensagem personalizada contextualizando o interesse');
  }
  if (
    candidateText.includes('acessibilidad') ||
    candidateText.includes('a11y') ||
    candidateText.includes('inclus') ||
    candidateText.includes('mentoria') ||
    candidateText.includes('comunidad')
  ) {
    cultureSignals.push('Cultura de impacto: menções a acessibilidade, inclusão ou comunidade');
  }
  if (cultureSignals.length === 0) {
    cultureSignals.push(
      'Potencial de cultura: perfil da comunidade Nísia — vale explorar colaboração, autonomia e comunicação na conversa',
    );
  }

  const message =
    highlights.length > 0
      ? `Para a vaga de ${job.title}, ${candidate.name} combina por ${highlights.join(', ')}.`
      : `Para a vaga de ${job.title}, ainda não há correspondência direta de palavras-chave no perfil/currículo — vale validar experiência prática e fit cultural na entrevista.`;

  return { message, matchedSkills, gaps, cultureSignals };
}