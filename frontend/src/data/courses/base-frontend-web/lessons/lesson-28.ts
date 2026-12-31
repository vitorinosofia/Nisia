import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson28: Aula = {
  id: 'fe-ts-06',
  titulo: 'Aula 6 · Normalização de dados e contratos',
  duracaoMin: 20,
  resumo: 'Mapeie formatos externos inconsistentes para o modelo interno.',
  secoes: [
    {
      titulo: 'Camada de borda',
      texto: 'Traduza campos de API na entrada antes de renderizar.',
      codigoExemplo: 'return { id: raw.course_id, titulo: raw.course_name };',
    },
  ],
  checkpoint: ['Isolar nomes externos do domínio da aplicação'],
  desafio: {
    linguagem: 'typescript',
    enunciado: 'Implemente mapearCurso(raw) retornando { id, titulo } a partir de course_id e course_name.',
    codigoInicial: 'function mapearCurso(raw) {\n  // seu código aqui\n}',
    dicas: ['Mapeie course_id para id e course_name para titulo.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'mapearCurso');
      if (typeof fn !== 'function') return falhaFuncao('mapearCurso');
      const out = (fn as (r: { course_id: number; course_name: string }) => { id: number; titulo: string })({
        course_id: 1,
        course_name: 'HTML',
      });
      return [{ passou: out?.id === 1 && out?.titulo === 'HTML', descricao: `Recebido: ${JSON.stringify(out)}` }];
    },
  },
};