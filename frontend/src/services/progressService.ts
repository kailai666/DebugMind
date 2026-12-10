/**
 * Progress service — dashboard and learning analytics.
 *
 * Real mode endpoints (Python backend):
 *   GET /api/progress/overview
 *   GET /api/progress/categories
 *   GET /api/progress/activity?days=14
 *   GET /api/progress/recent
 *   GET /api/progress/history
 *   GET /api/progress/recommendation
 *
 * Mock mode: fixtures from src/data/mockData.ts.
 */

import { apiRequest, IS_MOCK_MODE, mockDelay } from './api';
import type {
  ActivityEvent,
  ActivityPoint,
  CategoryStat,
  HistoryEntry,
  ProgressOverview,
  Recommendation,
  MisconceptionProfile,
  PilotEvaluationInput,
  PilotEvaluationResult,
} from '@/types';
import {
  MOCK_CATEGORY_STATS,
  MOCK_DISTRIBUTION,
  MOCK_HISTORY,
  MOCK_OVERVIEW,
  MOCK_RECENT_ACTIVITY,
  MOCK_RECOMMENDATION,
  buildMockTimeline,
} from '@/data/mockData';

export async function getOverview(): Promise<ProgressOverview> {
  if (!IS_MOCK_MODE) {
    return apiRequest<ProgressOverview>('/api/progress/overview');
  }
  await mockDelay(150, 400);
  return MOCK_OVERVIEW;
}

export async function getCategoryStats(): Promise<CategoryStat[]> {
  if (!IS_MOCK_MODE) {
    return apiRequest<CategoryStat[]>('/api/progress/categories');
  }
  await mockDelay(150, 400);
  return MOCK_CATEGORY_STATS;
}

export async function getActivityTimeline(days = 14): Promise<ActivityPoint[]> {
  if (!IS_MOCK_MODE) {
    return apiRequest<ActivityPoint[]>(`/api/progress/activity?days=${days}`);
  }
  await mockDelay(150, 400);
  return buildMockTimeline(days);
}

export async function getRecentActivity(): Promise<ActivityEvent[]> {
  if (!IS_MOCK_MODE) {
    return apiRequest<ActivityEvent[]>('/api/progress/recent');
  }
  await mockDelay(150, 400);
  return MOCK_RECENT_ACTIVITY;
}

export async function getHistory(): Promise<HistoryEntry[]> {
  if (!IS_MOCK_MODE) {
    return apiRequest<HistoryEntry[]>('/api/progress/history');
  }
  await mockDelay(150, 400);
  return MOCK_HISTORY;
}

export async function getRecommendation(): Promise<Recommendation> {
  if (!IS_MOCK_MODE) {
    return apiRequest<Recommendation>('/api/progress/recommendation');
  }
  await mockDelay(150, 400);
  return MOCK_RECOMMENDATION;
}

export async function getDistribution(): Promise<Array<{ category: string; count: number }>> {
  if (!IS_MOCK_MODE) {
    return apiRequest<Array<{ category: string; count: number }>>('/api/progress/distribution');
  }
  await mockDelay(150, 400);
  return MOCK_DISTRIBUTION;
}


export async function getMisconceptionProfile(): Promise<MisconceptionProfile> {
  return apiRequest<MisconceptionProfile>('/api/progress/profile');
}

export async function recordPilotEvaluation(
  evaluation: PilotEvaluationInput,
): Promise<{
  saved: boolean;
  study_name: string;
  category: string;
  phase: 'before' | 'after';
  total_questions: number;
  errors: number;
  error_rate: number;
}> {
  return apiRequest('/api/progress/pilot', {
    method: 'POST',
    body: evaluation,
  });
}

export async function getPilotResults(
  studyName?: string,
): Promise<{ results: PilotEvaluationResult[] }> {
  const query = studyName
    ? `?study_name=${encodeURIComponent(studyName)}`
    : '';
  return apiRequest<{ results: PilotEvaluationResult[] }>(
    `/api/progress/pilot${query}`,
  );
}
