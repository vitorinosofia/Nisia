import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson33: Aula = {
  id: 'fe-lab-04',
  titulo: 'Desafio 4 · Lista interativa',
  duracaoMin: 20,
  resumo: 'Adicione, alterne conclusão e remova tarefas sem mutar o array original.',
  secoes: [{ titulo: 'Critério', texto: 'Ignore texto vazio ao adicionar.' }],
  checkpoint: ['Estado previsível em operações de lista'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente adicionarTarefa(lista, titulo) retornando novo array.',
    codigoInicial: 'function adicionarTarefa(lista, titulo) {\n  // seu código aqui\n}',
    dicas: ['Faça trim() e retorne [...lista, { titulo, concluida: false }].'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'adicionarTarefa');
      if (typeof fn !== 'function') return falhaFuncao('adicionarTarefa');
      const out = (fn as (l: unknown[], t: string) => { titulo: string }[])([], 'Estudar');
      return [{ passou: out.length === 1 && out[0].titulo === 'Estudar', descricao: `Recebido: ${JSON.stringify(out)}` }];
    },
  },
};