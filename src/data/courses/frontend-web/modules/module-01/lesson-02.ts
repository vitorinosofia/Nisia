import type { Aula } from '../../../../../types/tracks';

export const lesson02: Aula = {
  id: 'fe-aula-2',
  tipoAtividade: 'aula',
  titulo: 'Normalização de dados e contratos em TS',
  duracaoMin: 12,
  resumo: 'Trate espaços extras, caixa alta e campos opcionais antes de renderizar.',
  secoes: [
    {
      titulo: 'Trim e busca case-insensitive',
      texto: 'Normalize buscas com trim() e toLowerCase() para não perder resultados por diferença de caixa.',
      codigoExemplo: `const termo = busca.trim().toLowerCase();`,
    },
    {
      titulo: 'Guardas de tipagem em TypeScript',
      texto: 'Use optional chaining (?.) e fallbacks antes de acessar propriedades em objetos opcionais.',
      codigoExemplo: `const empresa = vaga.empresa?.trim() || 'Não informada';`,
    },
  ],
  checkpoint: [
    'Normalizar entrada antes de filtrar ou comparar',
    'Validar arrays e campos opcionais antes do .map()',
  ],
  midia: { audioDuracao: '3 min' },
};