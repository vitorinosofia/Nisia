export type PracticeCategory = 'logic' | 'grammar' | 'speaking';

export interface PracticeQuestion {
  id: string;
  category: PracticeCategory;
  title: string;
  prompt: string;
  options?: string[];
  answerIndex?: number;
  aiHint: string;
  explanation: string;
  trackSlug?: string;
  rubric?: string[];
  speakingRubric?: string[];
}

export interface PracticeFeedback {
  scoreSummary: string;
  strengths: string[];
  improvements: string[];
  suggestedOutline: string;
  source: 'local-rubric' | 'gemini' | 'ai-endpoint';
}
