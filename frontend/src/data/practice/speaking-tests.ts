import type { PracticeQuestion } from '../../types/practice-tests';

export const SPEAKING_TESTS: PracticeQuestion[] = [
  {
    id: 'speaking-01',
    category: 'speaking',
    title: 'Apresentação em 60 segundos (fala / entrevista)',
    prompt:
      'Explique em voz alta (ou rascunhe em texto) uma transição de carreira ou projeto que você liderou, sem exageros.',
    speakingRubric: [
      'Contexto: qual era o problema ou objetivo inicial?',
      'Ação: o que você fez de fato (ferramentas, decisões, colaboração)?',
      'Resultado: o que mudou ou o que você aprendeu na prática?',
    ],
    aiHint: 'Use a estrutura Situação -> Ação -> Resultado e evite enrolar no começo.',
    explanation:
      'Respostas orais objetivas (45–90s) funcionam melhor quando começam pelo resultado ou pelo recorte principal.',
  },
  {
    id: 'speaking-02',
    category: 'speaking',
    title: 'Defesa técnica sob pressão',
    prompt:
      'Um avaliador pergunta: "Por que você escolheu essa abordagem em vez de outra?" Como você responderia de forma clara?',
    speakingRubric: [
      'Reconhecer trade-offs (prós e contras) em vez de defender como verdade absoluta.',
      'Conectar a escolha ao prazo, acessibilidade ou manutenção.',
      'Mostrar o que você mudaria se o cenário crescesse.',
    ],
    aiHint: 'Cite pelo menos um trade-off real (ex.: simplicidade vs. flexibilidade).',
    explanation:
      'Avaliadores buscam raciocínio de trade-off e clareza, não perfeição decorada.',
  },
];