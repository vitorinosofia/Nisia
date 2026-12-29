import type { Aula, Modulo } from '../../../types/tracks';

const challenge = (
  id: string,
  number: number,
  titulo: string,
  enunciado: string,
  codigoInicial: string,
): Aula => ({
  id,
  tipoAtividade: 'desafio',
  titulo: `Desafio ${number} · ${titulo}`,
  duracaoMin: 20,
  resumo: 'Resolva o problema aplicando HTML, CSS, JavaScript ou TypeScript.',
  secoes: [{ titulo: 'Enunciado', texto: enunciado }],
  desafio: {
    linguagem: number >= 5 ? 'typescript' : 'javascript',
    enunciado,
    codigoInicial,
    dicas: ['Leia o caso de entrada', 'Defina o resultado esperado', 'Teste primeiro o caminho mais simples'],
    validar: () => [{ passou: false, descricao: 'Implemente o desafio e execute os testes no terminal.' }],
  },
});

export const module05Challenges: Modulo = {
  id: 'base-fe-module-05',
  titulo: 'Módulo 5 · Desafios práticos',
  descricao: 'Provas técnicas rápidas e projeto final integrado.',
  aulas: [
    challenge('fe-challenge-01', 1, 'Estrutura semântica', 'Crie uma função que retorne um artigo HTML com título e parágrafo.', 'function criarArtigo(titulo, texto) {\n  // seu código aqui\n}'),
    challenge('fe-challenge-02', 2, 'Card responsivo', 'Implemente uma função que retorne classes CSS para uma grade responsiva.', 'function montarGrid(colunas) {\n  // seu código aqui\n}'),
    challenge('fe-challenge-03', 3, 'Contador de itens', 'Retorne a quantidade de elementos válidos em um array.', 'function contarValidos(itens) {\n  // seu código aqui\n}'),
    challenge('fe-challenge-04', 4, 'Validação de formulário', 'Valide nome, e-mail e confirme que todos os campos estão preenchidos.', 'function validarFormulario(dados) {\n  // seu código aqui\n}'),
    challenge('fe-challenge-05', 5, 'Resposta tipada', 'Modele uma resposta de API com dados e status.', 'interface RespostaApi {\n  // defina os campos\n}'),
    challenge('fe-challenge-06', 6, 'Lista segura', 'Filtre uma lista tipada sem permitir valores indefinidos.', 'function filtrarItens(itens: Array<string | undefined>): string[] {\n  // seu código aqui\n}'),
    {
      id: 'fe-final-project',
      tipoAtividade: 'desafio',
      titulo: 'Projeto final · Landing page acessível',
      duracaoMin: 90,
      resumo: 'Integre HTML, CSS, JavaScript e TypeScript em uma página responsiva.',
      secoes: [
        {
          titulo: 'Entregáveis',
          texto: 'Construa uma landing page com cabeçalho, conteúdo principal, chamada para ação e versão mobile.',
        },
        {
          titulo: 'Critérios',
          texto: 'Use HTML semântico, contraste adequado, navegação por teclado, responsividade e validação clara de formulário.',
        },
      ],
      atividadeEscrita: {
        enunciado: 'Explique as decisões de estrutura, estilo e comportamento tomadas no projeto.',
        placeholder: 'Descreva a hierarquia, o layout responsivo, os estados e os testes realizados.',
        pontosChave: ['semântica', 'responsividade', 'acessibilidade', 'estado', 'validação'],
      },
      desafio: {
        linguagem: 'typescript',
        enunciado: 'Implemente uma função tipada que valida o nome e o e-mail de uma inscrição.',
        codigoInicial: `interface Inscricao {\n  nome: string;\n  email: string;\n}\n\nfunction validarInscricao(inscricao: Inscricao): boolean {\n  // seu código aqui\n}`,
        dicas: ['Remova espaços antes da validação', 'Exija nome com pelo menos duas letras', 'Considere o caractere @ no e-mail'],
        validar: () => [{ passou: false, descricao: 'Envie o projeto final para a revisão da trilha.' }],
      },
    },
  ],
};
