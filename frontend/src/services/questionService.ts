import { apiRequest, IS_MOCK_MODE, mockDelay, newId } from './api';
import type {
  AnswerFeedback,
  Difficulty,
  GeneratedQuestion,
  ValidationResult,
} from '@/types';
import { MOCK_QUESTIONS } from '@/data/mockData';
import { notifyProgressUpdated } from './progressEvents';

export interface GenerateOptions {
  category: string | null;
  difficulty: Difficulty;
}

const DIFFICULTY_ORDER: Difficulty[] = ['Easy', 'Medium', 'Hard'];

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function pickMockQuestion({ category, difficulty }: GenerateOptions): GeneratedQuestion {
  const pool = MOCK_QUESTIONS;
  const byBoth = pool.filter((q) => q.target_category === category && q.difficulty === difficulty);
  const byDifficulty = pool.filter((q) => q.difficulty === difficulty);
  const byCategory = pool.filter((q) => q.target_category === category);
  const byCategoryRelaxed = pool.filter(
    (q) => q.target_category === category && DIFFICULTY_ORDER.includes(q.difficulty as Difficulty),
  );

  const source =
    byBoth.length > 0 ? byBoth :
    byDifficulty.length > 0 ? byDifficulty :
    byCategory.length > 0 ? byCategory :
    byCategoryRelaxed.length > 0 ? byCategoryRelaxed : pool;

  const pick = source[Math.floor(Math.random() * source.length)];
  return { ...pick, question_id: `mock_q_${Date.now().toString(36)}` };
}

export async function generateQuestion(options: GenerateOptions): Promise<GeneratedQuestion> {
  if (!IS_MOCK_MODE) {
    return apiRequest<GeneratedQuestion>('/api/questions/generate', {
      method: 'POST',
      body: { category: options.category, difficulty: options.difficulty },
      timeoutMs: 90000,
    });
  }
  await mockDelay(600, 1200);
  return pickMockQuestion(options);
}

export async function validateAnswer(
  question: GeneratedQuestion,
  answer: string,
): Promise<AnswerFeedback> {
  if (!IS_MOCK_MODE) {
    const result = await apiRequest<AnswerFeedback>('/api/questions/validate', {
      method: 'POST',
      body: { question_id: question.question_id, answer },
    });

    notifyProgressUpdated();
    return result;
  }

  await mockDelay(400, 900);

  const expected = normalize(question.expected_answer);
  const given = normalize(answer);
  const correct =
    given.length >= 2 && (given.includes(expected) || (expected.includes(given) && given.length >= 4));

  return {
    correct,
    explanation: question.explanation,
    expected_answer: question.expected_answer,
  };
}

export async function validateGeneratedQuestion(
  question: GeneratedQuestion,
): Promise<ValidationResult> {
  if (!IS_MOCK_MODE) {
    return apiRequest<ValidationResult>('/api/questions/validate-generation', {
      method: 'POST',
      body: question,
      timeoutMs: 60000,
    });
  }
  await mockDelay(250, 600);
  const hasCode = question.cpp_code.trim().length > 0;
  return {
    question_id: question.question_id,
    valid: true,
    target_category: question.target_category,
    compilation_status: hasCode ? 'success' : 'not_applicable',
    diagnostic_match: hasCode,
    validation_errors: [],
  };
}

export const sessionId = () => newId('sess');
