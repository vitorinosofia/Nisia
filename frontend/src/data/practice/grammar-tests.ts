import type { PracticeQuestion } from '../../types/practice-tests';

export const GRAMMAR_TESTS: PracticeQuestion[] = [
  {
    id: 'grammar-01',
    category: 'grammar',
    title: 'Concordância verbal em relatório',
    prompt: 'Escolha a frase correta para um e-mail profissional:',
    options: [
      'Fazem dois meses que entregamos o relatório.',
      'Faz dois meses que entregamos o relatório.',
      'Fazem dois meses á que entregamos o relatório.',
      'Houveram muitas dúvidas sobre o escopo.',
    ],
    answerIndex: 1,
    aiHint: 'O verbo "fazer" indicando tempo decorrido é impessoal (não vai para o plural).',
    explanation:
      'No sentido de tempo decorrido, "fazer" fica no singular: "Faz dois meses...". Da mesma forma, "há" no sentido de existir/ocorrer fica no singular.',
  },
  {
    id: 'grammar-02',
    category: 'grammar',
    title: 'Concordância com expressão partitiva',
    prompt: 'Qual opção soa mais adequada e correta em documentação técnica?',
    options: [
      'A maioria das candidatas aprovou o teste prático.',
      'A maioria das candidatas aprovou ou aprovaram — tanto faz em e-mail formal.',
      'A maioria das candidatas enviou o portfólio (ou enviaram).',
      'A maioria das candidatas foi aprovado.',
    ],
    answerIndex: 2,
    aiHint: 'Com núcleo coletivo seguido de plural ("a maioria das candidatas"), singular e plural são aceitos; cuide do gênero.',
    explanation:
      'Em "A maioria das candidatas", tanto o singular ("enviou") quanto o plural ("enviaram") são gramaticalmente aceitos, mantendo o gênero feminino.',
  },
];