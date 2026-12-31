export type PracticeCategory = 'logic' | 'grammar' | 'speaking';

export interface PracticeQuestion {
  id: string;
  category: PracticeCategory;
  trackSlug?: string;
  title: string;
  prompt: string;
  options?: string[];
  answerIndex?: number;
  speakingRubric?: string[];
  aiHint: string;
  explanation: string;
}

export interface PracticeFeedback {
  scoreSummary: string;
  strengths: string[];
  improvements: string[];
  suggestedOutline: string;
  source: 'local-rubric' | 'ai-endpoint';
}