/**
 * Analysis service â€” bridge between the Code Analyzer UI and the diagnostic
 * backend.
 *
 * Mock mode (no VITE_API_BASE_URL): runs a purely local, pattern-based
 * simulation of the GCC â†’ Clang-Tidy â†’ UBSan â†’ ASan â†’ evidence â†’ AI pipeline.
 * Results are ALWAYS flagged `simulated: true` and the UI labels them as
 * such â€” the frontend never claims the real tools ran.
 *
 * Real mode: POSTs the source to the Python backend (`/api/analyze`), which
 * runs the actual toolchain and Qwen2.5-Coder-7B classification and returns
 * the same AnalysisResult JSON shape.
 */

import { apiRequest, IS_MOCK_MODE, mockDelay, newId } from './api';
import type {
  AnalysisResult,
  ClassificationResult,
  DiagnosticIssue,
  DiagnosticTool,
  PipelineStage,
  Severity,
} from '@/types';
import { getMisconception } from '@/constants/misconceptions';
import { notifyProgressUpdated } from './progressEvents';

export const PIPELINE_TOOLS: Array<{ id: string; tool?: DiagnosticTool }> = [
  { id: 'gcc', tool: 'GCC' },
  { id: 'clang_tidy', tool: 'Clang-Tidy' },
  { id: 'ubsan', tool: 'UBSan' },
  { id: 'asan', tool: 'ASan' },
];

export function createStages(): PipelineStage[] {
  return [
    { id: 'gcc', label: 'Running GCC', tool: 'GCC', status: 'pending', detail: 'g++ -std=c++17 -Wall -Wextra' },
    {
      id: 'clang_tidy',
      label: 'Running Clang-Tidy',
      tool: 'Clang-Tidy',
      status: 'pending',
      detail: 'bugprone-* Â· cppcoreguidelines-* checks',
    },
    { id: 'ubsan', label: 'Running UBSan', tool: 'UBSan', status: 'pending', detail: '-fsanitize=undefined' },
    { id: 'asan', label: 'Running ASan', tool: 'ASan', status: 'pending', detail: '-fsanitize=address' },
    { id: 'evidence', label: 'Preparing diagnostic evidence', status: 'pending', detail: 'Merging tool reports' },
    { id: 'ai', label: 'AI classification', tool: 'AI', status: 'pending', detail: 'Qwen2.5-Coder-7B via Ollama' },
  ];
}

// ---------------------------------------------------------------------------
// Local pattern-based detection (mock mode only)
// ---------------------------------------------------------------------------

interface DetectionOutput {
  issues: DiagnosticIssue[];
  evidence: string[];
  votes: Record<string, number>;
}

const REASONING: Record<string, string> = {
  M1: 'A pointer that can be null is dereferenced without a guard. The sanitizer evidence shows a null-pointer access at the flagged line, which is characteristic of null-pointer misuse.',
  M2: 'The pointer is deleted and subsequently dereferenced, resulting in a use-after-free error. ASan confirms the access happens after the heap allocation was released.',
  M3: 'Ownership of the allocation is unclear: the same memory is released more than once (or never released). This points to a memory-ownership error rather than an indexing or arithmetic mistake.',
  M4: 'An array is indexed outside its declared bounds, typically from an off-by-one loop condition. The sanitizer report shows an out-of-bounds access at the flagged line.',
  M5: 'Arithmetic on a signed integer exceeds its representable range. UBSan reports signed integer overflow, indicating an assumption that int values grow without bound.',
  M6: 'A division or modulo is evaluated with a denominator that is zero at the point of the operation. The evidence shows the runtime division-by-zero trap, a common division-logic misconception.',
  M7: 'A variable is read before it is ever assigned a value. The compiler indicates the value is used uninitialized, so the program result depends on indeterminate stack contents.',
  M8: 'A conversion silently discards information: integer division truncates before the assignment and a C-style cast narrows the value. This indicates an incorrect mental model of implicit type conversion.',
};

const ALTERNATIVES: Record<string, string[]> = {
  M1: [
    'Reading a never-initialized pointer (M7) produces the same crash signature.',
    'If the memory was already freed, the fault could be a dangling pointer (M2) instead.',
  ],
  M2: [
    'If the same allocation is released twice, this is an ownership error (M3) rather than simple use-after-free.',
    'An uninitialized pointer (M7) can point into freed memory and mimic this report.',
  ],
  M3: [
    'A use-after-free (M2) on the same buffer can look like a double free if the timing is unclear.',
    'A plain leak is also an ownership issue, but check whether an index error (M4) corrupted the bookkeeping metadata.',
  ],
  M4: [
    'If the array came from `new[]`, the report may indicate a memory-ownership mix-up (M3).',
    'Heap corruption from an unrelated overflow can move the fault address away from the real cause.',
  ],
  M5: [
    'A division error (M6) can produce similarly extreme values if the denominator underflows.',
    'Incorrect type conversion (M8) may silently narrow the value before the overflow becomes visible.',
  ],
  M6: [
    'If the denominator was computed from an uninitialized variable, the root cause is M7 rather than M6.',
    'Integer overflow (M5) in the numerator can produce surprising quotients without a zero denominator.',
  ],
  M7: [
    'If the variable is a pointer, the correct category is null pointer misuse (M1).',
    'Garbage values can also come from an incorrect type conversion (M8) of a wider value.',
  ],
  M8: [
    'If the truncation comes from an implicit `double â†’ int` on overflow, an integer range misconception (M5) may coexist.',
    'Surprising results from integer division are sometimes logged as division errors (M6) in student reports.',
  ],
};

function detectIssues(code: string): DetectionOutput {
  const lines = code.split('\n');
  const issues: DiagnosticIssue[] = [];
  const evidence = new Set<string>();
  const votes: Record<string, number> = {};

  const addVote = (category: string, weight: number) => {
    votes[category] = (votes[category] ?? 0) + weight;
  };
  const addEvidence = (token: string) => evidence.add(token);
  const addIssue = (
    tool: DiagnosticTool,
    category: string,
    lineNo: number,
    message: string,
    severity: Severity,
  ) => {
    issues.push({
      id: newId('iss'),
      tool,
      category,
      line: Math.max(1, lineNo),
      message,
      severity,
      code_snippet: (lines[lineNo - 1] ?? '').trim(),
    });
  };

  // -- Null pointer misuse (M1) --------------------------------------------
  const nullVars = new Map<string, number>();
  const guarded = new Set<string>();
  lines.forEach((line, idx) => {
    const init = line.match(/\b(\w+)\s*=\s*(?:nullptr|NULL)\b/);
    if (init) nullVars.set(init[1], idx);
    if (/\b(?:if|while)\s*\(/.test(line)) {
      for (const v of nullVars.keys()) {
        if (new RegExp(`\\b${v}\\b`).test(line)) guarded.add(v);
      }
    }
  });
  for (const [v, declIdx] of nullVars) {
    if (guarded.has(v)) continue;
    for (let i = declIdx + 1; i < lines.length; i++) {
      const use = new RegExp(`\\b${v}\\s*(?:->|\\[)`).exec(lines[i]);
      if (!use) continue;
      addIssue('GCC', 'M1', i + 1, `possible null pointer dereference: '${v}' [-Wnull-dereference]`, 'medium');
      addVote('M1', 2);
      addEvidence('null-dereference');
      addIssue('UBSan', 'M1', i + 1, `member access within null pointer of type 'Node' (runtime)`, 'high');
      addVote('M1', 3);
      addEvidence('member-access-within-null-pointer');
      addIssue('ASan', 'M1', i + 1, 'SEGV on unknown address 0x000000000000 â€” null pointer dereference', 'critical');
      addVote('M1', 3);
      addEvidence('segv-null-dereference');
      break;
    }
  }

  // -- Aliases, deletes, double free / use-after-free / leaks (M2, M3) ------
  const alias = new Map<string, string>();
  lines.forEach((line) => {
    const a = /\b(\w+)\s*=\s*(\w+)\s*;/.exec(line);
    if (a && a[1] !== a[2]) alias.set(a[1], a[2]);
  });
  const resolve = (name: string): string => {
    const seen = new Set<string>([name]);
    let cur = alias.get(name) ?? name;
    while (alias.has(cur) && !seen.has(cur)) {
      seen.add(cur);
      cur = alias.get(cur) as string;
    }
    return cur;
  };

  const deletedRoots = new Set<string>();
  const deleteEvents: Array<{ root: string; lineIdx: number }> = [];
  lines.forEach((line, idx) => {
    const del = /\bdelete\s*(?:\[\s*\])?\s+(\w+)/.exec(line);
    if (!del) return;
    const root = resolve(del[1]);
    if (deletedRoots.has(root)) {
      addIssue('ASan', 'M3', idx + 1, 'attempting double-free on memory that was already released', 'critical');
      addVote('M3', 3);
      addEvidence('double-free');
      addIssue(
        'Clang-Tidy',
        'M3',
        idx + 1,
        `cppcoreguidelines-owning-memory: '${del[1]}' is freed twice â€” ownership is ambiguous`,
        'medium',
      );
      addVote('M3', 2);
    } else {
      deletedRoots.add(root);
      deleteEvents.push({ root, lineIdx: idx });
    }
  });

  // use-after-free: any later mention of a deleted pointer (or its aliases)
  for (const event of deleteEvents) {
    const names = [...alias.entries()]
      .filter(([, root]) => root === event.root)
      .map(([name]) => name);
    names.push(event.root);
    for (let i = event.lineIdx + 1; i < lines.length; i++) {
      if (/\bdelete\b/.test(lines[i])) continue;
      const used = names.some((n) => new RegExp(`\\b${n}\\b`).test(lines[i]));
      if (!used) continue;
      addIssue(
        'ASan',
        'M2',
        i + 1,
        `heap-use-after-free: READ of '${event.root}' after delete[] at line ${event.lineIdx + 1}`,
        'critical',
      );
      addVote('M2', 3);
      addEvidence('use_after_free');
      addIssue(
        'Clang-Tidy',
        'M2',
        i + 1,
        `clang-analyzer-cplusplus.NewDelete: use of memory after it is freed`,
        'medium',
      );
      addVote('M2', 2);
      break;
    }
  }

  // leaks: new without any matching delete
  lines.forEach((line, idx) => {
    const alloc = /\b(\w+)\s*=\s*new\b/.exec(line);
    if (!alloc) return;
    if (!deletedRoots.has(resolve(alloc[1]))) {
      addIssue(
        'Clang-Tidy',
        'M3',
        idx + 1,
        `clang-analyzer-cplusplus.NewDeleteLeaks: potential leak of memory pointed to by '${alloc[1]}'`,
        'medium',
      );
      addVote('M3', 2);
      addEvidence('memory-leak');
    }
  });

  // -- Array indexing errors (M4) -------------------------------------------
  const arrays = new Map<string, { size: number; declIdx: number }>();
  lines.forEach((line, idx) => {
    const decl = /\b(?:int|double|float|char|long)\s+(\w+)\s*\[\s*(\d+)\s*\]/.exec(line);
    if (decl) arrays.set(decl[1], { size: parseInt(decl[2], 10), declIdx: idx });
  });
  lines.forEach((line, idx) => {
    const loop = /for\s*\(\s*(?:int|size_t|unsigned)\s+(\w+)\s*=\s*\d+\s*;\s*\w+\s*<=\s*(\d+)/.exec(line);
    if (!loop) return;
    const [, loopVar, boundStr] = loop;
    const bound = parseInt(boundStr, 10);
    let flagged = false;
    for (let j = idx + 1; j < Math.min(idx + 9, lines.length) && !flagged; j++) {
      for (const [name, info] of arrays) {
        if (info.size !== bound) continue;
        if (!new RegExp(`\\b${name}\\s*\\[\\s*${loopVar}\\b`).test(lines[j])) continue;
        addIssue(
          'UBSan',
          'M4',
          j + 1,
          `index ${bound} out of bounds for type '${name}[${info.size}]'`,
          'high',
        );
        addVote('M4', 2);
        addEvidence('index-out-of-bounds');
        addIssue(
          'ASan',
          'M4',
          j + 1,
          'stack-buffer-overflow: READ of size 4 one element past the end of the array',
          'critical',
        );
        addVote('M4', 3);
        addEvidence('stack-buffer-overflow');
        flagged = true;
        break;
      }
    }
  });
  // direct literal out-of-bounds indexes (e.g. scores[5] on a 5-element array)
  lines.forEach((line, idx) => {
    for (const [name, info] of arrays) {
      if (idx === info.declIdx) continue;
      const direct = new RegExp(`\\b${name}\\s*\\[\\s*(\\d+)\\s*\\]`).exec(line);
      if (direct && parseInt(direct[1], 10) >= info.size) {
        addIssue(
          'UBSan',
          'M4',
          idx + 1,
          `index ${direct[1]} out of bounds for type '${name}[${info.size}]'`,
          'high',
        );
        addVote('M4', 2);
        addEvidence('index-out-of-bounds');
        break;
      }
    }
  });

  // -- Integer overflow (M5) -------------------------------------------------
  lines.forEach((line, idx) => {
    if (/INT_MAX\s*\+|2147483647\s*\+|INT_MIN\s*-|2147483648\s*\+/.test(line)) {
      addIssue('GCC', 'M5', idx + 1, 'integer overflow in expression [-Woverflow]', 'medium');
      addVote('M5', 1);
      addIssue(
        'UBSan',
        'M5',
        idx + 1,
        "signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'",
        'high',
      );
      addVote('M5', 3);
      addEvidence('signed-integer-overflow');
    }
  });

  // -- Division errors (M6) ---------------------------------------------------
  const zeroVars = new Set<string>();
  lines.forEach((line) => {
    const z = /\b(?:int|double|float|long)\s+(\w+)\s*=\s*0\s*;/.exec(line);
    if (z) zeroVars.add(z[1]);
  });
  lines.forEach((line, idx) => {
    const div = /\b(\w+)\s*(?:\/|%)\s*(\w+)/.exec(line);
    if (div && zeroVars.has(div[2])) {
      addIssue('GCC', 'M6', idx + 1, `division by zero will occur when '${div[2]}' is used [-Wdiv-by-zero]`, 'medium');
      addVote('M6', 1);
      addIssue('UBSan', 'M6', idx + 1, `division by zero â€” denominator '${div[2]}' is 0 at this point`, 'high');
      addVote('M6', 3);
      addEvidence('division-by-zero');
      return;
    }
    if (/\/\s*0(?![.\d])/.test(line) || /%\s*0(?![.\d])/.test(line)) {
      addIssue('UBSan', 'M6', idx + 1, 'division by zero â€” literal zero denominator', 'high');
      addVote('M6', 3);
      addEvidence('division-by-zero');
    }
  });

  // -- Uninitialized variables (M7) -------------------------------------------
  const declared = new Map<string, number>();
  const assigned = new Set<string>();
  const reportedUninit = new Set<string>();
  lines.forEach((line, idx) => {
    const decl = /\b(?:int|long|double|float|char)\s+(\w+)\s*;/.exec(line);
    if (decl) declared.set(decl[1], idx);
    const assign = /\b(\w+)\s*=(?!=)/.exec(line);
    if (assign && declared.has(assign[1])) assigned.add(assign[1]);
    for (const [v, declIdx] of declared) {
      if (idx <= declIdx || assigned.has(v) || reportedUninit.has(v)) continue;
      const use = new RegExp(`(?<![>.\\w])${v}\\b`).exec(line);
      if (!use) continue;
      reportedUninit.add(v);
      addIssue(
        'GCC',
        'M7',
        idx + 1,
        `variable '${v}' is used uninitialized in this function [-Wuninitialized]`,
        'high',
      );
      addVote('M7', 3);
      addEvidence('use-uninitialized');
    }
  });

  // -- Incorrect type conversion (M8) ------------------------------------------
  lines.forEach((line, idx) => {
    if (/\(\s*(?:int|char|short|long|float|double)\s*\)/.test(line)) {
      addIssue(
        'Clang-Tidy',
        'M8',
        idx + 1,
        'google-readability-casting: C-style cast is discouraged; use static_cast or brace initialization',
        'low',
      );
      addVote('M8', 2);
      addEvidence('c-style-cast');
    }
    const intDiv = /\bdouble\s+(\w+)\s*=\s*[\w.]+\s*\/\s*[\w.]+/.exec(line);
    if (intDiv && /\bdouble\s+\w+\s*=\s*\d+\s*\/\s*\d+/.test(line)) {
      addIssue(
        'Clang-Tidy',
        'M8',
        idx + 1,
        `misc-integer-division: integer division truncates before the assignment to double ('${intDiv[1]}')`,
        'medium',
      );
      addVote('M8', 2);
      addEvidence('integer-division-truncation');
    }
    if (/\bstatic_cast\s*<\s*(?:int|char|short)\s*>/.test(line)) {
      addIssue(
        'Clang-Tidy',
        'M8',
        idx + 1,
        'narrowing static_cast may discard the fractional part of the value',
        'low',
      );
      addVote('M8', 1);
      addEvidence('narrowing-conversion');
    }
  });

  // Deduplicate identical tool+line findings (e.g. alias windows overlapping)
  const seen = new Set<string>();
  const deduped = issues.filter((iss) => {
    const key = `${iss.tool}|${iss.line}|${iss.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { issues: deduped, evidence: [...evidence], votes };
}

function classify(detection: DetectionOutput): ClassificationResult {
  const ranked = Object.entries(detection.votes).sort((a, b) => b[1] - a[1]);
  if (ranked.length === 0) {
    return {
      predicted_category: null,
      category_name: 'No clear misconception detected',
      confidence: 'None',
      reasoning:
        'No memory-safety, initialization, arithmetic or conversion issue patterns were found in the simulated pass. The code looks reasonable, but only the real backend can give a definitive verdict.',
      supporting_evidence: [],
      alternative_explanations: [],
    };
  }
  const [top, weight] = ranked[0];
  const meta = getMisconception(top);
  const topLines = detection.issues
    .filter((i) => i.category === top)
    .map((i) => i.line)
    .sort((a, b) => a - b);
  const firstLine = topLines.length > 0 ? topLines[0] : null;
  const confidence = weight >= 3 ? 'High' : weight === 2 ? 'Medium' : 'Low';
  return {
    predicted_category: top,
    category_name: meta?.name ?? top,
    confidence,
    reasoning: `${REASONING[top] ?? 'Pattern-based match on the submitted code.'}${
      firstLine ? ` Key evidence was collected at line ${firstLine}.` : ''
    }`,
    supporting_evidence: detection.evidence,
    alternative_explanations: ALTERNATIVES[top] ?? [],
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function analyzeCode(
  code: string,
  onStage?: (stages: PipelineStage[]) => void,
): Promise<AnalysisResult> {
  if (!IS_MOCK_MODE) {
    const data = await apiRequest<Omit<AnalysisResult, 'simulated'>>('/api/analyze', {
      method: 'POST',
      body: { code, tools: ['gcc', 'clang-tidy', 'ubsan', 'asan'] },
timeoutMs:600000,
    });
    notifyProgressUpdated();
    return { ...data, simulated: false };
  }

  const stages = createStages();
  const emit = () => onStage?.(stages.map((s) => ({ ...s })));

  const detection = detectIssues(code);
  const classification = classify(detection);
  const issuesFor = (tool: DiagnosticTool) => detection.issues.filter((i) => i.tool === tool);

  const runStage = async (id: string, doneDetail: string) => {
    const stage = stages.find((s) => s.id === id);
    if (!stage) return;
    stage.status = 'running';
    emit();
    await mockDelay(400, 850);
    stage.status = 'done';
    stage.detail = doneDetail;
    emit();
  };

  await runStage('gcc', `${issuesFor('GCC').length} finding(s)`);
  await runStage('clang_tidy', `${issuesFor('Clang-Tidy').length} finding(s)`);
  await runStage('ubsan', `${issuesFor('UBSan').length} finding(s)`);
  await runStage('asan', `${issuesFor('ASan').length} finding(s)`);
  await runStage('evidence', `${detection.evidence.length} evidence item(s)`);
  await runStage(
    'ai',
    classification.predicted_category
      ? `Predicted ${classification.predicted_category} Â· ${classification.confidence} confidence`
      : 'No misconception pattern detected',
  );

  return {
    id: newId('ana'),
    submitted_at: new Date().toISOString(),
    code,
    issues: detection.issues,
    classification,
    simulated: true,
  };
}

