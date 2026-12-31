import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson12: Aula = {
  id: 'fe-css-06',
  tipoAtividade: 'aula',
  titulo: 'Aula 6 · Flexbox e alinhamento',
  duracaoMin: 16,
  resumo: 'Distribua itens em uma linha ou coluna com alinhamento previsível.',
  secoes: [
    {
      titulo: 'Direção e alinhamento',
      texto:
        'Flexbox organiza elementos em um eixo principal e permite controlar posição, espaçamento e quebra dos itens.',
      codigoExemplo:
        '.menu { display: flex; align-items: center; justify-content: space-between; gap: 16px; }\n@media (max-width: 640px) { .menu { flex-wrap: wrap; } }',
      codeLanguage: 'css',
      preview: {
        enabled: true,
        language: 'css',
        editable: true,
        css:
          '.menu{display:flex;align-items:center;justify-content:space-between;gap:16px;border:1px solid #1F1F1F;padding:16px;border-radius:12px;background:#FFFDFA}.menu a{color:#6B0F62;font-weight:800}',
        height: 140,
      },
    },
  ],
  checkpoint: [
    'Diferenciar justify-content de align-items',
    'Usar gap para espaçamento entre itens',
  ],
  perguntaProva: {
    enunciado: 'Qual propriedade distribui os itens ao longo do eixo principal?',
    opcoes: ['justify-content', 'align-items', 'text-align'],
    correta: 0,
    explicacao: 'justify-content controla o alinhamento no eixo principal do flex container.',
  },
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente itensPorLinha(total, tamanho) usando divisão inteira.',
    codigoInicial: 'function itensPorLinha(total, tamanho) {\n  // seu código aqui\n}',
    dicas: ['Use Math.floor(total / tamanho).'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'itensPorLinha');
      if (typeof fn !== 'function') return falhaFuncao('itensPorLinha');
      const out = Number((fn as (total: number, tamanho: number) => unknown)(10, 3));
      return [{ passou: out === 3, descricao: `Esperado: 3 | Recebido: ${out}` }];
    },
  },
};
