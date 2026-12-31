import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson31: Aula = {
  id: 'fe-lab-02',
  titulo: 'Desafio 2 · Formulário validado',
  duracaoMin: 20,
  resumo: 'Valide nome, e-mail e área de interesse antes do envio.',
  secoes: [{ titulo: 'Critério', texto: 'Bloqueie envio quando faltar campo obrigatório.' }],
  checkpoint: ['Labels associados e feedback claro'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente validarInscricao({ nome, email, area }) retornando boolean.',
    codigoInicial: 'function validarInscricao(dados) {\n  // seu código aqui\n}',
    dicas: ['Confira trim() de nome/area e "@" em email.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'validarInscricao');
      if (typeof fn !== 'function') return falhaFuncao('validarInscricao');
      const ok = (fn as (d: { nome: string; email: string; area: string }) => boolean)({
        nome: 'Ana',
        email: 'ana@x.com',
        area: 'Frontend',
      });
      return [{ passou: ok === true, descricao: `Esperado: true | Recebido: ${ok}` }];
    },
  },
};