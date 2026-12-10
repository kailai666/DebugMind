/**
 * DebugMind shared contracts.
 *
 * `ClassificationResult`, `GeneratedQuestion` and `ValidationResult` are the
 * integration contracts agreed with the Python diagnostic backend — keep the
 * field names exactly as defined here (snake_case) so JSON maps 1:1.
 */

// ---------------------------------------------------------------------------
// Backend integration contracts
// ---------------------------------------------------------------------------

export interface ClassificationResult {
  predicted_category: string | null;
  category_name: string;
  confidence: string;
  reasoning: string;
  supporting_evidence: string[];
  alternative_explanations: string[];
}

export interface GeneratedQuestion {
  question_id: string;
  target_category: string;
  difficulty: string;
  question: string;
  cpp_code: string;
  expected_answer: string;
  explanation: string;
  learning_objective: string;
}

export interface ValidationResult {
  question_id: string;
  valid: boolean;
  target_category: string;
  compilation_status: string;
  diagnostic_match: boolean;
  validation_errors: string[];
}

// ---------------------------------------------------------------------------
// Diagnostics pipeline
// ---------------------------------------------------------------------------

export type DiagnosticTool = 'GCC' | 'Clang-Tidy' | 'UBSan' | 'ASan' | 'AI';

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface DiagnosticIssue {
  id: string;
  tool: DiagnosticTool;
  /** Misconception id (M1…M8) or 'general'. */
  category: string;
  line: number;
  message: string;
  severity: Severity;
  /** Trimmed source line the finding refers to. */
  code_snippet?: string;
}

export type StageStatus = 'pending' | 'running' | 'done' | 'error';

export interface PipelineStage {
  id: string;
  label: string;
  tool?: DiagnosticTool;
  status: StageStatus;
  detail?: string;
}

export interface AnalysisResult {
  id: string;
  submitted_at: string;
  code: string;
  issues: DiagnosticIssue[];
  classification: ClassificationResult;
  /** True when produced by the frontend mock pipeline (no real tool run). */
  simulated: boolean;
}

// ---------------------------------------------------------------------------
// Practice
// ---------------------------------------------------------------------------

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface AnswerFeedback {
  correct: boolean;
  explanation: string;
  expected_answer: string;
}

// ---------------------------------------------------------------------------
// Progress / analytics
// ---------------------------------------------------------------------------

export interface ProgressOverview {
  total_submissions: number;
  questions_attempted: number;
  questions_solved: number;
  overall_progress: number;
  current_streak_days: number;
}

export interface CategoryStat {
  category: string;
  attempted: number;
  solved: number;
  accuracy: number;
}

export interface ActivityPoint {
  date: string;
  submissions: number;
  questions: number;
  solved: number;
}

export type ActivityKind = 'analysis' | 'practice' | 'achievement';

export interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  title: string;
  detail: string;
  category?: string;
  time: string;
}

export interface HistoryEntry {
  id: string;
  date: string;
  category: string;
  difficulty: string;
  outcome: 'solved' | 'failed' | 'partial';
  score: number;
}

export interface Recommendation {
  category: string;
  title: string;
  reason: string;
  accuracy: number;
  suggested_difficulty: string;
}


// ---------------------------------------------------------------------------
// Misconception profile and pilot evaluation
// ---------------------------------------------------------------------------

export interface MisconceptionProfileItem {
  category: string;
  name: string;
  analysis_count: number;
  confidence_levels: string[];
  first_seen: string | null;
  last_seen: string | null;
  practice_attempted: number;
  practice_correct: number;
  practice_incorrect: number;
  practice_accuracy: number | null;
}

export interface MisconceptionProfile {
  total_categories_tracked: number;
  total_analyses: number;
  categories: MisconceptionProfileItem[];
}

export interface PilotEvaluationInput {
  study_name: string;
  category: string;
  phase: 'before' | 'after';
  total_questions: number;
  errors: number;
}

export interface PilotEvaluationResult {
  study_name: string;
  category: string;
  category_name: string;
  before: {
    total_questions: number;
    errors: number;
    recorded_at: string;
  } | null;
  after: {
    total_questions: number;
    errors: number;
    recorded_at: string;
  } | null;
  before_error_rate: number | null;
  after_error_rate: number | null;
  percentage_point_change: number | null;
  relative_error_reduction: number | null;
  status: 'complete' | 'awaiting_after' | 'awaiting_before';
}
