import type { ResultadoTeste } from '../../types/tracks';

export function rodarFuncao(codigo: string, nomeFuncao: string) {
  const codigoLimpo = codigo
    .replace(/:\s*(string|number|boolean|any|void)(\[\])?/g, '')
    .replace(/interface\s+\w+\s*\{[^}]*\}/g, '');

  const executor = new Function(`
    "use strict";
    ${codigoLimpo}
    return typeof ${nomeFuncao} !== "undefined" ? ${nomeFuncao} : undefined;
  `);

  return executor();
}

export function falhaFuncao(nomeFuncao: string): ResultadoTeste[] {
  return [{ passou: false, descricao: `Crie a função ${nomeFuncao}.` }];
}