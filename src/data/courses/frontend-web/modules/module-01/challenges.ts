import type { Aula } from '../../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../../runner';

export const module01Challenges: Aula[] = [
  {
    id: 'fe-lab-1',
    tipoAtividade: 'desafio',
    titulo: 'Desafio 01 · Botão acessível e estado desabilitado',
    duracaoMin: 10,
    resumo: 'Questão conceitual + implementação no mini terminal.',
    secoes: [
      {
        titulo: 'O que a prova técnica cobra',
        texto: 'Atenção a atributos HTML obrigatórios e retorno exato, sem espaços extras.',
      },
    ],
    perguntaProva: {
      enunciado: 'Qual atributo evita que um botão dentro de <form> envie o formulário sem querer?',
      opcoes: ['type="button"', 'role="link"', 'aria-hidden="true"'],
      correta: 0,
      explicacao: 'type="button" define ação neutra e evita submit acidental.',
    },
    desafio: {
      linguagem: 'javascript',
      enunciado: 'Implemente `montarTagBotao(rotulo)` retornando `<button type="button">ROTULO</button>`.',
      codigoInicial: `function montarTagBotao(rotulo) {\n  // seu código aqui\n}`,
      dicas: [
        'Use template string com crases.',
        'Retorne exatamente `<button type="button">${rotulo}</button>`.',
      ],
      validar: (codigo) => {
        const fn = rodarFuncao(codigo, 'montarTagBotao');
        if (typeof fn !== 'function') return falhaFuncao('montarTagBotao');
        const saida = String(fn('Salvar')).trim();
        return [
          {
            passou: saida === '<button type="button">Salvar</button>',
            descricao: `Esperado: <button type="button">Salvar</button> | Recebido: ${saida}`,
          },
        ];
      },
    },
  },
];