import type { Aula } from '../../../../types/tracks';

export const lesson03: Aula = {
  id: 'fe-m1-l3',
  tipoAtividade: 'aula',
  titulo: '03 · Estrutura de um documento HTML',
  duracaoMin: 12,
  resumo:
    'Conheça DOCTYPE, html, lang, head com metadados, body e indentação para organizar o documento.',
  secoes: [
    {
      titulo: 'DOCTYPE e elemento raiz',
      texto:
        '<!DOCTYPE html> informa que o documento utiliza HTML moderno. O elemento <html> envolve o documento inteiro. O atributo lang, como lang="pt-BR", identifica o idioma principal e ajuda tecnologias assistivas e mecanismos de busca.',
    },
    {
      titulo: 'Head e metadados',
      texto:
        'A área <head> contém informações sobre o documento que não são apresentadas como conteúdo principal da página. É comum incluir codificação de caracteres, título da aba, descrição e links para folhas de estilo.',
    },
    {
      titulo: 'Body e indentação',
      texto:
        'O <body> contém o conteúdo apresentado na página: títulos, textos, imagens, formulários e outros elementos. Indentação é o recuo usado para mostrar a relação entre elementos aninhados; não muda o significado do HTML, mas facilita leitura e manutenção.',
      codigoExemplo:
        '<!DOCTYPE html>\n<html lang="pt-BR">\n  <head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <title>Meu primeiro site</title>\n  </head>\n  <body>\n    <h1>Olá, mundo!</h1>\n    <p>Minha primeira página web.</p>\n  </body>\n</html>',
      codeLanguage: 'html',
      preview: { enabled: true, language: 'html', editable: true, height: 150 },
    },
  ],
  checkpoint: [
    'Localizar metadados em <head> e conteúdo visível em <body>',
    'Manter lang="pt-BR" e meta viewport configurados',
    'Atividade prática: monte um documento completo com idioma português, título próprio e viewport',
  ],
  perguntaProva: {
    enunciado: 'Em qual parte ficam os metadados e em qual parte fica o conteúdo da página?',
    opcoes: [
      'Os metadados ficam em head; o conteúdo apresentado ao usuário fica em body.',
      'Os metadados ficam em body; o conteúdo fica em head.',
      'Ambos ficam obrigatoriamente dentro de footer.',
    ],
    correta: 0,
    explicacao:
      'Os metadados ficam em head; o conteúdo apresentado ao usuário fica em body.',
  },
  midia: { audioDuracao: '4 min' },
};