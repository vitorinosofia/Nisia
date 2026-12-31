import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson24: Aula = {
  id: 'fe-ts-02',
  tipoAtividade: 'aula',
  titulo: 'Aula 2 · Tipos primitivos e união',
  duracaoMin: 16,
  resumo: 'Use tipos primitivos e unions para representar estados possíveis.',
  secoes: [
    {
      titulo: 'Tipos seguros',
      texto:
        'string, number, boolean e null representam valores básicos. O operador | cria uma união de tipos possíveis.',
      codigoExemplo:
        'type Status = "ativa" | "rascunho";\nfunction podePublicar(status: Status): boolean { return status === "ativa"; }',
    },
  ],
  checkpoint: [
    'Reconhecer os principais tipos primitivos',
    'Usar union types para estados controlados',
  ],
  perguntaProva: {
    enunciado: 'Qual opção representa corretamente um estado como "ativa" ou "rascunho"?',
    opcoes: ['type Status = "ativa" | "rascunho"', 'type Status = "ativa" && "rascunho"', 'type Status = any'],
    correta: 0,
    explicacao: 'O operador | permite representar qualquer um dos valores listados.',
  },
  desafio: {
    linguagem: 'typescript',
    enunciado: 'Implemente rotuloStatus(status) retornando "Publicada" para "ativa" e "Rascunho" para "rascunho".',
    codigoInicial: 'function rotuloStatus(status) {\n  // seu código aqui\n}',
    dicas: ['Use uma comparação simples para cada status.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'rotuloStatus');
      if (typeof fn !== 'function') return falhaFuncao('rotuloStatus');
      const ativa = String((fn as (status: string) => unknown)('ativa'));
      const rascunho = String((fn as (status: string) => unknown)('rascunho'));
      return [
        { passou: ativa === 'Publicada', descricao: `Ativa: esperado Publicada | recebido ${ativa}` },
        { passou: rascunho === 'Rascunho', descricao: `Rascunho: esperado Rascunho | recebido ${rascunho}` },
      ];
    },
  },
};