export const AREAS = [
  'Frontend', 'Backend', 'Full Stack', 'Mobile', 'Dados', 'QA', 'DevOps & Cloud', 'Suporte', 'Outras de TI',
] as const;
export const WORK_MODELS = ['Remoto', 'Híbrido', 'Presencial', 'Não informado'] as const;
export const LEVELS = ['Estágio', 'Júnior', 'Pleno', 'Sênior', 'Não informado'] as const;

export type Area = (typeof AREAS)[number];
export type WorkModel = (typeof WORK_MODELS)[number];
export type Level = (typeof LEVELS)[number];

export interface JobText {
  title: string;
  company: string | null;
  location: string | null;
  description: string | null;
  category: string | null;
}

export interface JobTags {
  isTech: boolean;
  area: Area;
  workModel: WorkModel;
  levels: Level[]; // uma vaga "Pleno/Sênior" aparece nos dois filtros
  searchText: string;
}

/** Minúsculas e sem acentos: "Sênior" e "senior" passam a ser iguais. */
export function normalize(text: string | null | undefined): string {
  return (text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Sempre com \b (palavra inteira). A ordem define o desempate.
const AREA_PATTERNS: [Area, RegExp][] = [
  ['Full Stack', /\bfull[\s-]?stack\b/g],
  ['Mobile', /\b(mobile|android|ios|flutter|react native|kotlin|swift)\b/g],
  ['DevOps & Cloud', /\b(devops|devsecops|sre|cloud|kubernetes|docker|terraform|aws|azure|infraestrutura)\b/g],
  ['QA', /\b(qa|quality assurance|quality engineer|tester|analista de testes?|engenheir[oa] de testes?|testes? automatizados?|automacao de testes|qualidade de software)\b/g],
  ['Dados', /\b(dados|data|bi|business intelligence|analytics|sql|power bi|machine learning|etl)\b/g],
  ['Frontend', /\b(front[\s-]?end|react(?! native)|vue|angular|next\.?js|css|html)\b/g],
  ['Backend', /\b(back[\s-]?end|node(\.?js)?|python|java|golang|php|ruby|c#|spring|django)(?![\w#])|\.net\b/g],
  ['Suporte', /\b(suporte tecnico|suporte de ti|help ?desk|service desk|analista de suporte)\b/g],
];

const GENERIC_TECH =
  /\b(software|developer|desenvolvedor(a)?|programador(a)?|sistemas|tecnologia da informacao|ti|tech lead)\b/;
const TECH_CATEGORY = /\b(tecnologia|software|engineering|frontend|backend|dados|data|qa|devops)\b/;

function firstArea(text: string): Area | null {
  // "React Native" é mobile, e não frontend
  return AREA_PATTERNS.find(([, re]) => text.search(re) >= 0)?.[0] ?? null;
}

/** Na descrição, exige 2 termos diferentes para não classificar por uma menção solta. */
function areaFromDescription(text: string): Area | null {
  let best: Area | null = null;
  let bestCount = 1;
  for (const [area, re] of AREA_PATTERNS) {
    const count = new Set(text.match(re)).size;
    if (count > bestCount) {
      best = area;
      bestCount = count;
    }
  }
  return best;
}

const MODEL_IN_HEADER: [WorkModel, RegExp][] = [
  ['Híbrido', /\b(hibrid[oa]|hybrid)\b/],
  ['Remoto', /\b(remot[oa]|remote|home[\s-]?office|teletrabalho|anywhere)\b/],
  ['Presencial', /\b(presencial|on[\s-]?site)\b/],
];

// Na descrição só valem frases claras ("nuvem híbrida" não é trabalho híbrido)
const WORK_CONTEXT = '(modelo|trabalho|formato|regime|atuacao|modalidade|vaga|posicao)( de trabalho)?:? (e )?';
const MODEL_IN_DESCRIPTION: [WorkModel, RegExp][] = [
  ['Híbrido', new RegExp(`\\b(${WORK_CONTEXT}hibrid[oa]|hybrid (work|role|position|model|job))\\b`)],
  ['Remoto', new RegExp(`(\\b(${WORK_CONTEXT}(100% )?(remot[oa]|home[\\s-]?office)|fully remote|remote (work|role|position|job))\\b|100% (remot[oa]|home[\\s-]?office))`)],
  ['Presencial', new RegExp(`(\\b(${WORK_CONTEXT}(100% )?presencial|on[\\s-]?site (work|role|position|job))\\b|100% presencial)`)],
];

function findWorkModel(header: string, description: string): WorkModel {
  return (
    MODEL_IN_HEADER.find(([, re]) => re.test(header))?.[0] ??
    MODEL_IN_DESCRIPTION.find(([, re]) => re.test(description))?.[0] ??
    'Não informado'
  );
}

const LEVEL_PATTERNS: [Level, string][] = [
  ['Estágio', 'estagio|estagiari[oa]|intern|internship|trainee'],
  ['Júnior', 'junior|jr|entry[\\s-]level'],
  ['Pleno', 'pleno|pl(?![/\\w])|mid[\\s-]level'],
  ['Sênior', 'senior|sr|especialista|lead|staff|principal'],
];

const LEVEL_CONTEXT =
  '(nivel|senioridade|vaga de|vaga para|programa de|posicao de|desenvolvedor(a)?|analista|engenheir[oa]|developer|engineer):? ';

function findLevels(title: string, description: string): Level[] {
  const inTitle = LEVEL_PATTERNS.filter(([, p]) => new RegExp(`\\b(${p})\\b`).test(title));
  const found = inTitle.length
    ? inTitle
    : LEVEL_PATTERNS.filter(([, p]) => new RegExp(`\\b${LEVEL_CONTEXT}(${p})\\b`).test(description));

  return found.length ? found.map(([level]) => level) : ['Não informado'];
}

export function classifyJob(job: JobText): JobTags {
  const title = normalize(job.title);
  const description = normalize(job.description);
  const category = normalize(job.category);
  const location = normalize(job.location);

  const area = firstArea(title) ?? firstArea(category) ?? areaFromDescription(description);

  return {
    isTech: area !== null || GENERIC_TECH.test(title) || TECH_CATEGORY.test(category),
    area: area ?? 'Outras de TI',
    workModel: findWorkModel(`${title} ${location}`, description),
    levels: findLevels(title, description),
    searchText: [title, normalize(job.company), location, description].join(' '),
  };
}

export const CATEGORIES = [
  'Auxiliar Administrativo', 'Tecnologia', 'Atendimento', 'Design', 'Marketing', 'Gestão',
] as const;
export type Category = (typeof CATEGORIES)[number] | 'Outras';

const BEFORE_TECH: [Category, RegExp][] = [
  ['Auxiliar Administrativo', /\b(administrativ[oa]|auxiliar de escritorio)\b/],
  ['Design', /\b(design|designer|ux|ui)\b/],
  ['Marketing', /\b(marketing|social media|midias? socia(l|is)|conteudo|copywriter)\b/],
];
const AFTER_TECH: [Category, RegExp][] = [
  ['Atendimento', /\b(atendimento|atendente|recepcionista|sac|customer (success|service))\b/],
  ['Gestão', /\b(gestao|gestor[a]?|gerente|coordenador[a]?|supervisor[a]?|manager|operacoes|projetos)\b/],
];

export function categorize(job: JobText, tags: JobTags): Category {
  const title = normalize(job.title);
  const find = (list: [Category, RegExp][]) => list.find(([, re]) => re.test(title))?.[0];

  return (
    find(BEFORE_TECH) ??
    (firstArea(title) || GENERIC_TECH.test(title) ? 'Tecnologia' : undefined) ??
    find(AFTER_TECH) ??
    (tags.isTech ? 'Tecnologia' : 'Outras')
  );
}