import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson34: Aula = {
  id: 'fe-lab-05',
  titulo: 'Desafio 5 · Normalizar dados de estudantes',
  duracaoMin: 20,
  resumo: 'Padronize registros heterogêneos para { id, nome, email }.',
  secoes: [{ titulo: 'Critério', texto: 'Não quebre com campos ausentes.' }],
  checkpoint: ['Função pura e testável'],
  desafio: {
    linguagem: 'typescript',
    enunciado: 'Implemente normalizarEstudante(raw) retornando { id, nome, email }.',
    codigoInicial: 'function normalizarEstudante(raw) {\n  // seu código aqui\n}',
    dicas: ['Use fallback de string vazia para campos ausentes.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'normalizarEstudante');
      if (typeof fn !== 'function') return falhaFuncao('normalizarEstudante');
      const out = (fn as (r: Record<string, unknown>) => { id: string; nome: string; email: string })({
        id: 1,
        nome: 'Bia',
        email: 'bia@x.com',
      });
      return [{ passou: out.id === '1' && out.nome === 'Bia' && out.email === 'bia@x.com', descricao: `Recebido: ${JSON.stringify(out)}` }];
    },
  },
};