import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson07: Aula = {
  id: 'fe-css-01',
  tipoAtividade: 'desafio',
  titulo: 'Aula 1 · O que é CSS e como funciona a estilização?',
  duracaoMin: 12,
  resumo:
    'Separe estrutura (HTML) e apresentação (CSS), entenda o ciclo de renderização do navegador e escreva regras reutilizáveis.',
  secoes: [
    {
      titulo: 'Anatomia de uma regra CSS',
      texto:
        'Uma regra CSS é composta por um seletor (quem recebe o estilo) e um bloco de declarações entre chaves com pares propriedade: valor. O navegador lê de cima para baixo, aplica os valores compatíveis e calcula o estilo final antes de pintar a tela.',
      codigoExemplo:
        '/* Seletor de elemento + declarações */\nbody {\n  background: #FAF6F0;\n  color: #251823;\n  line-height: 1.5;\n}',
    },
    {
      titulo: 'Formas de incluir CSS e por que preferir folha externa',
      texto:
        'Há três caminhos principais: folha externa (<link rel="stylesheet">), bloco interno (<style>) e estilo inline (style="..."). A folha externa permite cache no navegador, reuso entre páginas e manutenção limpa; o inline deve ficar restrito a casos pontuais ou valores dinâmicos muito específicos.',
      codigoExemplo:
        '<head>\n  <link rel="stylesheet" href="/styles/tokens.css" />\n  <link rel="stylesheet" href="/styles/components.css" />\n</head>',
    },
    {
      titulo: 'Erros comuns de quem está começando',
      texto:
        'Esquecer o ponto e vírgula entre declarações pode invalidar a linha seguinte, usar unidades inválidas faz o navegador descartar a regra silenciosamente e abusar de !important dificulta a manutenção. Em projetos com design system, priorize variáveis/tokens e classes previsíveis.',
      codigoExemplo:
        '.card {\n  border: 1px solid #DACECA;\n  border-radius: 16px;\n  padding: 20px;\n}',
    },
  ],
  checkpoint: [
    'Diferenciar seletor, propriedade e valor dentro de uma regra CSS',
    'Preferir <link rel="stylesheet"> em vez de estilos inline repetidos',
    'Evitar !important como atalho para resolver conflitos de estilo',
    'Conferir regras descartadas na aba Elements / Computed do DevTools',
  ],
  desafio: {
    linguagem: 'javascript',
    enunciado:
      'Implemente montarRegraCss(seletor, prop, valor) retornando exatamente "SELETOR { prop: valor; }" (removendo espaços extras nas pontas dos argumentos).',
    codigoInicial:
      'function montarRegraCss(seletor, prop, valor) {\n  // sanitize os campos e retorne a regra formatada\n}',
    dicas: [
      'Use .trim() em seletor, prop e valor para evitar espaços sobrando.',
      'Retorne com template string: `${sel} { ${p}: ${v}; }`.',
    ],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'montarRegraCss');
      if (typeof fn !== 'function') return falhaFuncao('montarRegraCss');

      const typedFn = fn as (seletor: string, prop: string, valor: string) => unknown;

      const casoBasico = String(typedFn('.card', 'padding', '16px')).trim();
      const casoTrim = String(typedFn('  .btn-primary  ', ' background ', ' #6B0F62 ')).trim();
      const casoElemento = String(typedFn('body', 'color', '#251823')).trim();

      return [
        {
          passou: casoBasico === '.card { padding: 16px; }',
          descricao: `Regra padrão · Esperado: .card { padding: 16px; } | Recebido: ${casoBasico}`,
        },
        {
          passou: casoTrim === '.btn-primary { background: #6B0F62; }',
          descricao: `Sanitização de espaços · Esperado: .btn-primary { background: #6B0F62; } | Recebido: ${casoTrim}`,
        },
        {
          passou: casoElemento === 'body { color: #251823; }',
          descricao: `Seletor de elemento · Esperado: body { color: #251823; } | Recebido: ${casoElemento}`,
        },
      ];
    },
  },
};