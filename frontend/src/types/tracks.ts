export type NivelEstudo = 'Iniciante' | 'Intermediário' | 'Júnior → Pleno';
export type CorCapa = 'orange' | 'lime' | 'pink';
export type TipoAtividade = 'aula' | 'desafio';
export type PreviewLanguage = 'html' | 'css' | 'javascript';

export interface LivePreviewConfig {
  enabled: boolean;
  language: Extract<PreviewLanguage, 'html' | 'css'>;
  editable?: boolean;
  css?: string;
  height?: number;
}

export interface MidiaAula {
  audioUrl?: string;
  audioDuracao?: string;
  videoEmbedUrl?: string;
  legendaVideo?: string;
}

export interface ResultadoTeste {
  passou: boolean;
  descricao: string;
}

export interface DesafioAula {
  linguagem: 'javascript' | 'typescript';
  enunciado: string;
  codigoInicial: string;
  dicas: string[];
  validar: (codigo: string) => ResultadoTeste[];
}

export interface SecaoTexto {
  titulo: string;
  texto: string;
  codigoExemplo?: string;
  codeLanguage?: PreviewLanguage;
  preview?: LivePreviewConfig;
}

export interface PerguntaProva {
  enunciado: string;
  opcoes: string[];
  correta: number;
  explicacao: string;
}

export interface AtividadeEscrita {
  enunciado: string;
  placeholder: string;
  pontosChave: string[];
}

export interface Aula {
  id: string;
  tipoAtividade?: TipoAtividade; // 'aula' = leitura aprofundada | 'desafio' = bloco só de prática/prova
  titulo: string;
  duracaoMin: number;
  resumo: string;
  secoes: SecaoTexto[];
  checkpoint?: string[];
  perguntaProva?: PerguntaProva;
  atividadeEscrita?: AtividadeEscrita;
  midia?: MidiaAula;
  desafio?: DesafioAula;
}

export interface Modulo {
  id: string;
  titulo: string;
  descricao?: string;
  aulas: Aula[];
}

export interface TrilhaCurso {
  slug: string;
  codigo: string;
  tipo: 'Trilha' | 'Curso';
  area: 'Frontend' | 'Backend & Dados' | 'Gestão' | 'Atendimento';
  nivel: NivelEstudo;
  corCapa: CorCapa;
  titulo: string;
  descricao: string;
  objetivo: string;
  modulos: Modulo[];
}