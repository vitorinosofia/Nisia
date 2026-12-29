
import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson09: Aula = {
  id: 'fe-css-03',
  tipoAtividade: 'desafio',
  titulo: 'Aula 3 · Cascata, herança e especificidade',
  duracaoMin: 15,
  resumo: 'Entenda conflitos de estilo e evite !important repetido.',
  secoes: [
    {
      titulo: 'Herança',
      texto: 'color e font-family costumam ser herdadas; margin e border não.',
    },
  ],
  checkpoint: ['Resolver conflitos com seletores simples antes de apelar para !important'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente pesoEspecificidade(ids, classes, tags) retornando ids * 100 + classes * 10 + tags.',
    codigoInicial: 'function pesoEspecificidade(ids, classes, tags) {\n  // seu código aqui\n}',
    dicas: ['Some os pesos na ordem informada.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'pesoEspecificidade');
      if (typeof fn !== 'function') return falhaFuncao('pesoEspecificidade');
      const out = Number((fn as (...a: number[]) => unknown)(1, 2, 1));
      return [{ passou: out === 121, descricao: `Esperado: 121 | Recebido: ${out}` }];
    },
  },
};