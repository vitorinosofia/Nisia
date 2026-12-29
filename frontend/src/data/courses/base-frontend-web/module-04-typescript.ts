import type { Aula, Modulo } from '../../../types/tracks';

const lesson = (id: string, titulo: string, resumo: string, assunto: string): Aula => ({
  id,
  tipoAtividade: 'aula',
  titulo,
  duracaoMin: 30,
  resumo,
  secoes: [
    {
      titulo: 'Por que tipar',
      texto: `${assunto} Tipos documentam o formato esperado dos dados e ajudam o editor a indicar erros antes da execução.`,
    },
    {
      titulo: 'Exemplo',
      texto: 'Comece pelos limites da função: entradas, saída e casos possíveis.',
      codigoExemplo: `interface Pessoa {\n  nome: string;\n  idade: number;\n}\n\nfunction apresentar(pessoa: Pessoa): string {\n  return \`\${pessoa.nome}, \${pessoa.idade} anos\`;\n}`,
      codeLanguage: 'javascript',
    },
  ],
  checkpoint: ['Escolha um tipo coerente com o dado', 'Evite usar any quando o formato é conhecido', 'Use tipos para tornar funções mais previsíveis'],
});

export const module04TypeScript: Modulo = {
  id: 'base-fe-module-04',
  titulo: 'Módulo 4 · TypeScript',
  descricao: 'Tipagem básica, interfaces, unions e componentes frontend tipados.',
  aulas: [
    lesson('fe-ts-01', 'Aula 1 · TypeScript no navegador', 'Entenda compilação, verificação e integração com JavaScript.', 'O navegador roda JavaScript, enquanto TypeScript adiciona segurança durante o desenvolvimento.'),
    lesson('fe-ts-02', 'Aula 2 · Tipos primitivos e inferência', 'Use string, number, boolean e deixe o TypeScript inferir valores simples.', 'Inferência permite tipagem útil sem anotação excessiva.'),
    lesson('fe-ts-03', 'Aula 3 · Arrays, objetos e interfaces', 'Modele dados repetidos e estruturas conhecidas.', 'Interfaces descrevem o formato público de objetos usados pela aplicação.'),
    lesson('fe-ts-04', 'Aula 4 · Funções tipadas', 'Defina parâmetros, retorno e casos opcionais.', 'Uma assinatura de função deixa explícito o que ela recebe e produz.'),
    lesson('fe-ts-05', 'Aula 5 · Union types e narrowing', 'Represente estados distintos e reduza tipos com validações.', 'Union types descrevem valores que podem assumir mais de um formato.'),
    lesson('fe-ts-06', 'Aula 6 · Generics', 'Crie funções e estruturas reutilizáveis sem perder tipos.', 'Generics preservam relacionamentos de tipo entre entradas e saídas.'),
    lesson('fe-ts-07', 'Aula 7 · Tipagem de eventos e APIs', 'Diferencie eventos, respostas HTTP e dados possivelmente ausentes.', 'Dados externos devem ser validados antes de serem usados pela interface.'),
  ],
};
