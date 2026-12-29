import type { Aula, Modulo } from '../../../types/tracks';

const aulasModulo01: Aula[] = [
  {
    id: 'fe-html-01',
    tipoAtividade: 'aula',
    titulo: 'Aula 1 · Como a internet e o navegador funcionam',
    duracaoMin: 12,
    resumo:
      'Entenda diferença entre internet e web, cliente, servidor, HTTP/HTTPS e o papel do front-end.',
    secoes: [
      {
        titulo: 'Internet, web e navegador',
        texto:
          'Internet é a rede de infraestrutura que conecta dispositivos. A web é um serviço sobre essa rede, e o navegador solicita recursos e monta a página para você.',
      },
      {
        titulo: 'Cliente, servidor e HTTPS',
        texto:
          'O navegador faz a requisição; o servidor responde com HTML, CSS, JavaScript ou dados. HTTPS criptografa esse trajeto entre cliente e servidor.',
        codigoExemplo:
          '<article style="font-family:system-ui,sans-serif;padding:16px;border:1px solid #1F1F1F;border-radius:14px;background:#FFFDFA;">\n  <p style="margin:0;font-size:11px;font-weight:800;color:#6B0F62;">HTTPS · 200 OK</p>\n  <h2 style="margin:6px 0 4px;font-size:18px;">Resposta do servidor</h2>\n  <p style="margin:0;color:#57454F;">O navegador recebeu o HTML e montou a tela.</p>\n</article>',
        codeLanguage: 'html',
        preview: { enabled: true, language: 'html', editable: true, height: 150 },
      },
    ],
    checkpoint: [
      'Diferenciar internet (rede) de web (serviço)',
      'Explicar o papel do cliente, servidor e HTTPS',
      'Desenhar o fluxo de uma requisição simples',
    ],
    perguntaProva: {
      enunciado: 'Qual é a diferença entre internet e web?',
      opcoes: [
        'Internet é a infraestrutura de redes; web é o serviço que disponibiliza páginas e aplicações.',
        'São sinônimos e o HTTPS substitui o servidor.',
        'Web é o cabo físico e a internet é apenas o HTML.',
      ],
      correta: 0,
      explicacao:
        'Internet é a infraestrutura de redes conectadas; web é um serviço que funciona sobre ela.',
    },
    midia: { audioDuracao: '4 min' },
  },
  {
    id: 'fe-html-02',
    tipoAtividade: 'aula',
    titulo: 'Aula 2 · Tags, elementos e atributos HTML',
    duracaoMin: 12,
    resumo:
      'Diferencie marcação, tag, elemento, tags vazias e atributos sem confundir com CSS ou JS.',
    secoes: [
      {
        titulo: 'Marcação não é lógica',
        texto:
          'HTML identifica partes do documento com tags. Um elemento reúne abertura, conteúdo e fechamento; tags como <img> e <input> são vazias.',
      },
      {
        titulo: 'Atributos na abertura',
        texto:
          'Atributos adicionam metadados ou comportamento na tag de abertura, como href em links ou alt em imagens.',
        codigoExemplo:
          '<h1>Base Front-end</h1>\n<p>HTML organiza o conteúdo.</p>\n<a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">Documentação MDN</a>',
        codeLanguage: 'html',
        preview: { enabled: true, language: 'html', editable: true, height: 140 },
      },
    ],
    checkpoint: [
      'Distinguir tag, elemento e atributo',
      'Identificar tags vazias como <img> e <input>',
      'Separar responsabilidade de HTML, CSS e JS',
    ],
    perguntaProva: {
      enunciado: 'Qual tecnologia define a estrutura e o significado do conteúdo?',
      opcoes: ['HTML', 'CSS', 'JavaScript'],
      correta: 0,
      explicacao:
        'HTML estrutura o conteúdo; CSS cuida da apresentação e JavaScript do comportamento.',
    },
    midia: { audioDuracao: '4 min' },
  },
  {
    id: 'fe-html-03',
    tipoAtividade: 'aula',
    titulo: 'Aula 3 · Estrutura básica de um documento HTML',
    duracaoMin: 12,
    resumo:
      'Organize DOCTYPE, html, lang, head com metadados, body e indentação legível.',
    secoes: [
      {
        titulo: 'Head vs. Body',
        texto:
          'DOCTYPE ativa o modo padrão. Em <head> entram charset, viewport e título; em <body> entra o conteúdo visível.',
        codigoExemplo:
          '<!DOCTYPE html>\n<html lang="pt-BR">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>nísia · Curso</title>\n  </head>\n  <body>\n    <h1>Olá, mundo!</h1>\n  </body>\n</html>',
        codeLanguage: 'html',
        preview: { enabled: true, language: 'html', editable: true, height: 140 },
      },
    ],
    checkpoint: [
      'Manter lang="pt-BR" e meta viewport',
      'Separar metadados em <head> e conteúdo em <body>',
      'Usar indentação consistente para leitura',
    ],
    perguntaProva: {
      enunciado: 'Onde ficam os metadados e onde fica o conteúdo visível da página?',
      opcoes: [
        'Metadados em head; conteúdo visível em body.',
        'Metadados em body; conteúdo em head.',
        'Ambos dentro de footer.',
      ],
      correta: 0,
      explicacao:
        'O <head> guarda metadados e o <body> contém o que é exibido na página.',
    },
    midia: { audioDuracao: '4 min' },
  },
  {
    id: 'fe-html-04',
    tipoAtividade: 'aula',
    titulo: 'Aula 4 · HTML semântico e acessibilidade',
    duracaoMin: 15,
    resumo:
      'Use landmarks, hierarquia de títulos e controles nativos para teclado e leitores de tela.',
    secoes: [
      {
        titulo: 'Elementos pela função',
        texto:
          'Prefira header, nav, main, section, article e footer em vez de encadear divs genéricas. Controles nativos como <button> já entregam foco e teclado.',
        codigoExemplo:
          '<header><h1>nísia</h1><nav><a href="#trilhas">Trilhas</a></nav></header>\n<main id="trilhas"><article><h2>HTML Semântico</h2><p>Estrutura clara.</p></article></main>',
        codeLanguage: 'html',
        preview: { enabled: true, language: 'html', editable: true, height: 170 },
      },
    ],
    checkpoint: [
      'Usar landmarks semânticos no layout',
      'Manter h1–h6 pela hierarquia do texto',
      'Preferir <button> nativo a <div> clicável',
    ],
    perguntaProva: {
      enunciado: 'Por que usar <button> em vez de uma <div> clicável para uma ação?',
      opcoes: [
        'O <button> já tem semântica, foco e interação por teclado nativos.',
        'Porque <div> não aceita eventos de clique.',
        'Porque <button> dispensa contraste visual.',
      ],
      correta: 0,
      explicacao:
        'Elementos nativos reduzem bugs de acessibilidade e evitam reimplementar teclado e foco.',
    },
    midia: { audioDuracao: '5 min' },
  },
  {
    id: 'fe-html-05',
    tipoAtividade: 'aula',
    titulo: 'Aula 5 · Links, imagens, listas e tabelas',
    duracaoMin: 15,
    resumo:
      'Conecte rotas com segurança, escreva alt útil e estruture listas e dados tabulares.',
    secoes: [
      {
        titulo: 'Segurança em links e alt em imagens',
        texto:
          'Ao usar target="_blank", inclua rel="noopener noreferrer". Em <img>, descreva o propósito no alt ou use alt="" se for puramente decorativa.',
        codigoExemplo:
          '<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n</ul>\n<a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">Referência</a>',
        codeLanguage: 'html',
        preview: { enabled: true, language: 'html', editable: true, height: 150 },
      },
    ],
    checkpoint: [
      'Combinar target="_blank" com rel="noopener noreferrer"',
      'Escrever alt adequado ou vazio em imagens decorativas',
      'Reservar <table> para dados tabulares',
    ],
    perguntaProva: {
      enunciado: 'Qual é a função principal do atributo alt em <img>?',
      opcoes: [
        'Oferecer alternativa textual para leitura assistiva e falhas de carregamento.',
        'Definir a espessura da borda em pixels.',
        'Comprimir o arquivo no servidor.',
      ],
      correta: 0,
      explicacao:
        'O alt transmite a informação da imagem quando ela não pode ser vista ou carregada.',
    },
    midia: { audioDuracao: '5 min' },
  },
  {
    id: 'fe-html-06',
    tipoAtividade: 'aula',
    titulo: 'Aula 6 · Formulários e validação nativa',
    duracaoMin: 15,
    resumo:
      'Associe label a input, escolha types adequados e use validação nativa antes do JS.',
    secoes: [
      {
        titulo: 'Rótulos explícitos e feedback',
        texto:
          'Vincule cada campo com htmlFor/id para ampliar a área de clique e o nome acessível. Atributos como required e type="email" ajudam na validação inicial.',
        codigoExemplo:
          '<form style="display:grid;gap:8px;max-width:320px;">\n  <label for="email">E-mail</label>\n  <input id="email" type="email" required placeholder="voce@exemplo.com" />\n  <button type="submit">Enviar</button>\n</form>',
        codeLanguage: 'html',
        preview: { enabled: true, language: 'html', editable: true, height: 165 },
      },
    ],
    checkpoint: [
      'Vincular cada <label> ao respectivo campo',
      'Usar type="email", required e autocomplete',
      'Tratar erros de envio de forma visível',
    ],
    perguntaProva: {
      enunciado: 'Qual vantagem direta de associar <label> ao <input>?',
      opcoes: [
        'Melhora acessibilidade, leitura por tecnologias assistivas e clique no rótulo.',
        'Impede qualquer envio de formulário sem backend.',
        'Substitui o CSS de layout.',
      ],
      correta: 0,
      explicacao:
        'A associação explícita dá nome acessível ao campo e foca o input ao clicar no rótulo.',
    },
    midia: { audioDuracao: '5 min' },
  },
];

export const module01WebHtml: Modulo = {
  id: 'base-fe-module-01',
  titulo: 'Módulo 1 · Web e HTML',
  descricao: 'Fundamentos da web, estrutura semântica, formulários e páginas acessíveis.',
  aulas: aulasModulo01,
};