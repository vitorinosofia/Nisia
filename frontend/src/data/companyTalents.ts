export const TALENT_LEVELS = [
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

export type TalentLevel = (typeof TALENT_LEVELS)[number];

export interface CompanyTalent {
  id: string;
  name: string;
  email: string;
  role: string;
  level: TalentLevel | string;
  location: string;
  experience: string;
  match: number;
  skills: string[];
  initials: string;
}

export const TALENTS: CompanyTalent[] = [
  {
    id: 'ana-silva',
    name: 'Ana Silva',
    email: 'ana.silva@email.com',
    role: 'Desenvolvedora Frontend',
    level: 'Pleno',
    location: 'São Paulo · Remoto',
    experience: '5 anos',
    match: 96,
    skills: ['React', 'TypeScript', 'Design Systems', 'Acessibilidade'],
    initials: 'AS',
  },
  {
    id: 'mariana-lima',
    name: 'Mariana Lima',
    email: 'mariana.lima@email.com',
    role: 'Analista de Dados',
    level: 'Pleno',
    location: 'Belo Horizonte · Híbrido',
    experience: '4 anos',
    match: 91,
    skills: ['SQL', 'Python', 'Power BI', 'ETL'],
    initials: 'ML',
  },
  {
    id: 'bianca-santos',
    name: 'Bianca Santos',
    email: 'bianca.santos@email.com',
    role: 'Product Designer',
    level: 'Sênior',
    location: 'Rio de Janeiro · Remoto',
    experience: '7 anos',
    match: 88,
    skills: ['Figma', 'Pesquisa', 'UX Writing', 'Prototipação'],
    initials: 'BS',
  },
  {
    id: 'juliana-rocha',
    name: 'Juliana Rocha',
    email: 'juliana.rocha@email.com',
    role: 'Engenheira de Software',
    level: 'Sênior',
    location: 'Curitiba · Híbrido',
    experience: '8 anos',
    match: 86,
    skills: ['Node.js', 'AWS', 'Arquitetura', 'APIs'],
    initials: 'JR',
  },
];