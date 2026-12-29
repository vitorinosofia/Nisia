import type { Aula, Modulo } from '../../../types/tracks';

const lesson = (id: string, titulo: string, resumo: string, assunto: string): Aula => ({
  id,
  tipoAtividade: 'aula',
  titulo,
  duracaoMin: 30,
  resumo,
  secoes: [
    {
      titulo: 'Conceito',
      texto: `${assunto} JavaScript permite ler dados, tomar decisões e alterar a interface em resposta às ações da pessoa.`,
    },
    {
      titulo: 'Código de referência',
      texto: 'Compare o resultado esperado antes de executar o programa. Depurar começa por nomes claros e pequenas verificações.',
      codigoExemplo: `const quantidade = 3;\nconst mensagem = quantidade === 1\n  ? '1 item'\n  : \`\${quantidade} itens\`;\nconsole.log(mensagem);`,
      codeLanguage: 'javascript',
    },
  ],
  checkpoint: ['Explique o fluxo de dados', 'Preveja o resultado antes de executar', 'Encontre o ponto exato de uma falha'],
});

export const module03JavaScript: Modulo = {
  id: 'base-fe-module-03',
  titulo: 'Módulo 3 · JavaScript',
  descricao: 'Variáveis, funções, arrays, objetos, DOM e eventos.',
  aulas: [
    lesson('fe-js-01', 'Aula 1 · Variáveis e tipos', 'Guarde e compare dados com const, let e tipos primitivos.', 'Variáveis são referências a valores usados pelo programa.'),
    lesson('fe-js-02', 'Aula 2 · Operadores e condicionais', 'Tome decisões com comparações e fluxo condicional.', 'Condições transformam resultados booleanos em caminhos de execução.'),
    lesson('fe-js-03', 'Aula 3 · Funções', 'Organize lógica reutilizável com parâmetros e retornos.', 'Uma função recebe entradas, executa uma tarefa e pode devolver uma saída.'),
    lesson('fe-js-04', 'Aula 4 · Arrays e loops', 'Percorra coleções e transforme dados.', 'Arrays representam listas ordenadas e loops evitam repetição manual.'),
    lesson('fe-js-05', 'Aula 5 · Objetos e métodos', 'Modele entidades com propriedades e comportamentos.', 'Objetos relacionam informações por meio de pares chave e valor.'),
    lesson('fe-js-06', 'Aula 6 · DOM e seleção de elementos', 'Encontre elementos e altere texto, atributos e classes.', 'O DOM representa o HTML como uma árvore que o JavaScript pode manipular.'),
    lesson('fe-js-07', 'Aula 7 · Eventos', 'Capture clique, envio de formulário e entrada do usuário.', 'Eventos conectam ações da pessoa a funções da aplicação.'),
    lesson('fe-js-08', 'Aula 8 · Fetch e estados assíncronos', 'Consuma APIs e represente carregamento, sucesso e erro.', 'Operações assíncronas terminam depois da execução inicial e precisam de estados visuais.'),
  ],
};
