import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson30: Aula = {
  id: 'fe-lab-01',
  titulo: 'Desafio 1 · Botão acessível',
  duracaoMin: 15,
  resumo: 'Retorne botão nativo com estado disabled quando não houver vagas.',
  secoes: [{ titulo: 'Critério', texto: 'Use <button> nativo, nunca <div>.' }],
  checkpoint: ['Foco visível e estado desabilitado'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente montarBotaoInscricao(temVagas) retornando string HTML.',
    codigoInicial: 'function montarBotaoInscricao(temVagas) {\n  // seu código aqui\n}',
    dicas: ['Inclua disabled quando !temVagas.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'montarBotaoInscricao');
      if (typeof fn !== 'function') return falhaFuncao('montarBotaoInscricao');
      const out = String((fn as (v: boolean) => unknown)(false));
      return [{ passou: out.includes('disabled') && out.includes('<button'), descricao: `Recebido: ${out}` }];
    },
  },
};