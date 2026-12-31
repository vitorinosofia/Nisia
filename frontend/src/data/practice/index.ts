import type { PracticeCategory, PracticeQuestion } from '../../types/practice-tests';
import { LOGIC_TESTS } from './logic-tests';
import { GRAMMAR_TESTS } from './grammar-tests';
import { SPEAKING_TESTS } from './speaking-tests';

export const ALL_PRACTICE_QUESTIONS: PracticeQuestion[] = [
  ...LOGIC_TESTS,
  ...GRAMMAR_TESTS,
  ...SPEAKING_TESTS,
];

export function getQuestionsByCategory(category: PracticeCategory): PracticeQuestion[] {
  return ALL_PRACTICE_QUESTIONS.filter((q) => q.category === category);
}