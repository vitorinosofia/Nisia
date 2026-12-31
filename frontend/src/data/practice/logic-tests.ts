import type { PracticeQuestion } from '../../types/practice-tests';

export const LOGIC_TESTS: PracticeQuestion[] = [
  {
    id: 'logic-01',
    category: 'logic',
    trackSlug: 'base-frontend-web',
    title: 'Sequência numérica em prova lógica',
    prompt: 'Qual é o próximo número da sequência: 2, 6, 12, 20, 30, __?',
    options: ['36', '42', '40', '48'],
    answerIndex: 1,
    aiHint: 'Observe a diferença entre cada termo consecutivo (+4, +6, +8, +10...).',
    explanation: 'As diferenças aumentam de 2 em 2: 2+4=6, 6+6=12, 12+8=20, 20+10=30, 30+12=42.',
  },
  {
    id: 'logic-02',
    category: 'logic',
    trackSlug: 'base-frontend-web',
    title: 'Condição lógica (E / OU)',
    prompt:
      'Uma vaga exige (portfólio pronto E inglês básico) OU indicação interna. Ana não tem indicação interna e tem portfólio pronto, mas não tem inglês básico. Ela atende à regra?',
    options: [
      'Sim, porque tem portfólio pronto.',
      'Não, porque precisa cumprir as duas condições do E ou ter indicação.',
      'Sim, porque a regra usa OU no final.',
      'Não é possível avaliar sem saber o salário.',
    ],
    answerIndex: 1,
    aiHint: 'Resolva primeiro o que está entre parênteses (E exige ambos verdadeiros).',
    explanation:
      '(Portfólio E inglês) é falso para Ana, e indicação interna também é falso. Falso OU falso = falso.',
  },
];