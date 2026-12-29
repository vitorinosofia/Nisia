import type { Aula } from '../../../../types/tracks';

export const lesson04: Aula = {
  id: 'fe-m1-l4',
  tipoAtividade: 'aula',
  titulo: '04 · HTML semântico e hierarquia de conteúdo',
  duracaoMin: 15,
  resumo:
    'Use elementos semânticos, hierarquia de títulos e controles nativos para acessibilidade e manutenção.',
  secoes: [
    {
      titulo: 'Elementos semânticos',
      texto:
        'HTML semântico significa escolher elementos pelo significado do conteúdo, e não apenas pela aparência. <header> representa cabeçalho; <nav>, navegação; <main>, conteúdo principal; <section>, agrupamento temático; <article>, conteúdo independente; <aside>, conteúdo complementar; e <footer>, rodapé.',
    },
    {
      titulo: 'Div, span e hierarquia de títulos',
      texto:
        '<div> e <span> são contêineres genéricos sem significado semântico próprio, úteis quando não há elemento mais apropriado ou para agrupar estilos. Use h1 a h6 para refletir a hierarquia do conteúdo, não apenas o tamanho visual.',
    },
    {
      titulo: 'Acessibilidade na prática',
      texto:
        'Elementos nativos comunicam função e estrutura às tecnologias assistivas. Um botão real é preferível a uma div que tenta imitar um botão, pois já oferece comportamento de teclado e semântica apropriada.',
      codigoExemplo:
        '<header><h1>Escola Aberta</h1><nav><a href="#cursos">Cursos</a></nav></header>\n<main><section id="cursos"><h2>Cursos disponíveis</h2><article><h3>HTML básico</h3><p>Aprenda a estruturar páginas.</p></article></section></main>\n<footer>Todos os direitos reservados.</footer>',
      codeLanguage: 'html',
      preview: { enabled: true, language: 'html', editable: true, height: 180 },
    },
  ],
  checkpoint: [
    'Separar seções com header, nav, main, section, article, aside e footer',
    'Preservar h1–h6 pela hierarquia do conteúdo',
    'Atividade prática: esboce a estrutura semântica de uma página de cursos com dois cards e rodapé',
  ],
  perguntaProva: {
    enunciado: 'Por que usar button em vez de uma div clicável para representar uma ação?',
    opcoes: [
      'O button já possui semântica e interação por teclado esperadas; uma div exigiria implementação manual.',
      'Porque div não aceita eventos de clique em navegadores modernos.',
      'Porque button remove a necessidade de contraste e foco visual.',
    ],
    correta: 0,
    explicacao:
      'O button já possui semântica e interação por teclado esperadas. Uma div exigiria implementação manual de foco, teclado e papel acessível.',
  },
  midia: { audioDuracao: '5 min' },
};