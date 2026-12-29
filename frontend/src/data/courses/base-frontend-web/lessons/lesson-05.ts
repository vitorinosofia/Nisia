import type { Aula } from '../../../../types/tracks';

export const lesson05: Aula = {
  id: 'fe-m1-l5',
  tipoAtividade: 'aula',
  titulo: '05 · Links, imagens, listas e tabelas',
  duracaoMin: 15,
  resumo:
    'Conecte páginas com segurança, escreva textos alternativos úteis e estruture listas e dados tabulares.',
  secoes: [
    {
      titulo: 'Links e imagens',
      texto:
        'O elemento <a> cria um hiperlink com href; para abrir em nova aba, combine target="_blank" com rel="noopener noreferrer". O elemento <img> usa src e alt: imagens informativas precisam de descrição útil, enquanto imagens decorativas podem usar alt="".',
    },
    {
      titulo: 'Listas e tabelas',
      texto:
        '<ul> cria lista não ordenada; <ol>, lista ordenada; e <li>, cada item. Tabelas servem para dados relacionados em linhas e colunas (não para layout geral), usando <th>, <td> e opcionalmente <caption>.',
      codigoExemplo:
        '<h2>Materiais</h2>\n<ul><li>Editor de código</li><li>Navegador</li></ul>\n<a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">Consultar documentação</a>\n<img src="capa.jpg" alt="Capa ilustrada do curso de HTML">',
      codeLanguage: 'html',
      preview: { enabled: true, language: 'html', editable: true, height: 160 },
    },
  ],
  checkpoint: [
    'Usar rel="noopener noreferrer" junto de target="_blank"',
    'Escrever alt adequado (ou vazio em itens decorativos)',
    'Atividade prática: crie uma seção de materiais com lista, link para documentação e imagem com alt',
  ],
  perguntaProva: {
    enunciado: 'Para que serve o atributo alt de uma imagem?',
    opcoes: [
      'Fornece alternativa textual quando a imagem não carrega e é lido por tecnologias assistivas.',
      'Define o tamanho em pixels da borda da imagem.',
      'Comprime o arquivo JPG automaticamente no servidor.',
    ],
    correta: 0,
    explicacao:
      'Ele fornece uma alternativa textual quando a imagem não pode ser vista ou carregada e é lido por tecnologias assistivas.',
  },
  midia: { audioDuracao: '5 min' },
};