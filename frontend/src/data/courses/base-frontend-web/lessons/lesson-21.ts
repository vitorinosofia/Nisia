import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson21: Aula = {
  id: 'fe-js-07',
  titulo: 'Aula 7 · Arrays e objetos',
  duracaoMin: 18,
  resumo: 'Transforme e filtre listas com map, filter e find sem mutação.',
  secoes: [
    {
      titulo: 'Imutabilidade prática',
      texto: 'filter e map devolvem novas coleções sem alterar o array original.',
      codigoExemplo: 'const nomes = cursos.filter((c) => c.disponivel).map((c) => c.nome);',
    },
  ],
  checkpoint: ['Escolher entre map, filter e find'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente nomesDisponiveis(cursos) retornando nomes onde disponivel === true.',
    codigoInicial: 'function nomesDisponiveis(cursos) {\n  // seu código aqui\n}',
    dicas: ['Encadeie filter e map.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'nomesDisponiveis');
      if (typeof fn !== 'function') return falhaFuncao('nomesDisponiveis');
      const out = (fn as (c: { nome: string; disponivel: boolean }[]) => string[])([
        { nome: 'HTML', disponivel: true },
        { nome: 'SQL', disponivel: false },
      ]);
      return [{ passou: JSON.stringify(out) === '["HTML"]', descricao: `Recebido: ${JSON.stringify(out)}` }];
    },
  },
};