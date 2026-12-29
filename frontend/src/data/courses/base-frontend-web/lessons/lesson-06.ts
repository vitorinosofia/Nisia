import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson06: Aula = {
  id: 'fe-html-06',
  tipoAtividade: 'desafio',
  titulo: 'Aula 6 · Formulários, inputs e acessibilidade',
  duracaoMin: 18,
  resumo: 'Associe label a input, escolha types adequados e valide antes do envio.',
  secoes: [
    {
      titulo: 'Rótulos explícitos',
      texto: 'Placeholder não substitui label; use htmlFor e id para ampliar o clique e o nome acessível.',
      codigoExemplo: '<label for="email">E-mail</label><input id="email" type="email" required />',
    },
  ],
  checkpoint: ['Vincular label ao campo e validar no servidor além do navegador'],
  desafio: {
    linguagem: 'javascript',
    enunciado: 'Implemente validarEmailSimples(email) retornando true se contiver "@" e "." após o "@".',
    codigoInicial: 'function validarEmailSimples(email) {\n  // seu código aqui\n}',
    dicas: ['Separe em partes com split("@") e confira o domínio.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'validarEmailSimples');
      if (typeof fn !== 'function') return falhaFuncao('validarEmailSimples');
      const ok =
        (fn as (e: string) => boolean)('ana@nisia.app') === true &&
        (fn as (e: string) => boolean)('ana-nisia') === false;
      return [{ passou: ok, descricao: `Validação de e-mail: ${ok ? 'ok' : 'falhou'}` }];
    },
  },
};