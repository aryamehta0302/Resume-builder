/**
 * AI integration models
 */

export interface AiRequest {
  prompt: string;
  context?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AiResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface AiSuggestion {
  id: string;
  type: AiSuggestionType;
  original: string;
  improved: string;
  accepted: boolean;
}

export type AiSuggestionType =
  | 'summary'
  | 'bullet-point'
  | 'skill'
  | 'experience'
  | 'cover-letter'
  | 'ats-optimization';

export interface AtsScoreResult {
  overallScore: number;
  categories: AtsCategory[];
  suggestions: string[];
  missingKeywords: string[];
  matchedKeywords: string[];
}

export interface AtsCategory {
  name: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface JobMatchResult {
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
}

export interface CoverLetterRequest {
  resumeData: string;
  jobDescription: string;
  companyName: string;
  tone: 'professional' | 'casual' | 'creative';
}
