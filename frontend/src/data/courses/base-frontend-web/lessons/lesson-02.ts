import type { Aula } from '../../../../types/tracks';

export const lesson02: Aula = {
  id: 'fe-m1-l2',
  tipoAtividade: 'aula',
  titulo: '02 · Conhecendo HTML, tags e elementos',
  duracaoMin: 12,
  resumo:
    'Entenda marcação, diferença entre tag e elemento, atributos e como HTML conversa com CSS e JavaScript.',
  secoes: [
    {
      titulo: 'O que é marcação?',
      texto:
        'HTML significa HyperText Markup Language (Linguagem de Marcação de Hipertexto). Uma linguagem de marcação utiliza instruções para identificar partes de um conteúdo. No HTML, essas instruções são escritas com tags, geralmente entre sinais de menor e maior. Não é, por si só, uma linguagem de programação.',
    },
    {
      titulo: 'Tags e elementos',
      texto:
        'Uma tag é a marcação, como <p>. Um elemento é a unidade do documento: normalmente inclui tag de abertura, conteúdo e tag de fechamento. Algumas tags são vazias, como <img> e <input>, e não envolvem texto entre abertura e fechamento.',
    },
    {
      titulo: 'Atributos',
      texto:
        'Atributos acrescentam informações ou configurações a um elemento. Em <a href="https://exemplo.com">Visitar</a>, href informa o destino do link. Atributos aparecem na tag de abertura.',
    },
    {
      titulo: 'HTML, CSS e JavaScript',
      texto:
        'HTML organiza o conteúdo; CSS define a apresentação visual; JavaScript permite lógica e interação. As três tecnologias trabalham em conjunto, mas têm responsabilidades diferentes.',
      codigoExemplo:
        '<h1>Meu primeiro site</h1>\n<p>Estou aprendendo HTML.</p>\n<a href="https://example.com">Conheça um exemplo</a>',
      codeLanguage: 'html',
      preview: { enabled: true, language: 'html', editable: true, height: 140 },
    },
  ],
  checkpoint: [
    'Diferenciar tag, elemento e atributo',
    'Identificar tags vazias como <img> e <input>',
    'Atividade prática: crie uma página com título, dois parágrafos e um link; altere texto e destino',
  ],
  perguntaProva: {
    enunciado: 'Qual tecnologia define a estrutura e o significado do conteúdo?',
    opcoes: ['HTML', 'CSS', 'JavaScript'],
    correta: 0,
    explicacao:
      'HTML. CSS cuida da apresentação e JavaScript acrescenta comportamento.',
  },
  midia: { audioDuracao: '4 min' },
};