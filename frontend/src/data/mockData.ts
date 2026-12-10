/**
 * MOCK DATA — clearly labelled frontend fixtures.
 *
 * Everything in this file is placeholder content for development and demo
 * purposes. None of it comes from a real GCC / Clang-Tidy / ASan / UBSan run
 * or from the AI backend. When the Python backend is connected
 * (VITE_API_BASE_URL), the services layer replaces this data with live
 * responses.
 */

import type { GeneratedQuestion } from '@/types';

// ---------------------------------------------------------------------------
// Progress fixtures
// ---------------------------------------------------------------------------

export const MOCK_OVERVIEW = {
  total_submissions: 132,
  questions_attempted: 94,
  questions_solved: 67,
  overall_progress: 71,
  current_streak_days: 6,
};

/** Issues detected per misconception category across all submissions. */
export const MOCK_DISTRIBUTION = [
  { category: 'M1', count: 14 },
  { category: 'M2', count: 22 },
  { category: 'M3', count: 11 },
  { category: 'M4', count: 27 },
  { category: 'M5', count: 9 },
  { category: 'M6', count: 12 },
  { category: 'M7', count: 18 },
  { category: 'M8', count: 15 },
];

export const MOCK_CATEGORY_STATS = [
  { category: 'M1', attempted: 19, solved: 13, accuracy: 68 },
  { category: 'M2', attempted: 24, solved: 11, accuracy: 46 },
  { category: 'M3', attempted: 14, solved: 11, accuracy: 79 },
  { category: 'M4', attempted: 22, solved: 9, accuracy: 41 },
  { category: 'M5', attempted: 8, solved: 7, accuracy: 88 },
  { category: 'M6', attempted: 19, solved: 14, accuracy: 74 },
  { category: 'M7', attempted: 12, solved: 7, accuracy: 58 },
  { category: 'M8', attempted: 21, solved: 13, accuracy: 62 },
];

/** Dates are generated relative to "today" so the demo always looks fresh. */
export function buildMockTimeline(days = 14) {
  const pattern = [
    [2, 3, 2],
    [1, 2, 1],
    [0, 1, 0],
    [3, 4, 3],
    [2, 2, 1],
    [1, 1, 1],
    [0, 0, 0],
    [2, 5, 4],
    [4, 6, 5],
    [1, 3, 2],
    [0, 2, 1],
    [3, 4, 3],
    [2, 4, 3],
    [1, 3, 2],
  ];
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const p = pattern[(days - 1 - i) % pattern.length] ?? [1, 1, 1];
    out.push({
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      submissions: p[0],
      questions: p[1],
      solved: p[2],
    });
  }
  return out;
}

export const MOCK_RECENT_ACTIVITY = [
  {
    id: 'act_1',
    kind: 'analysis' as const,
    title: 'Use-after-free pattern submitted',
    detail: 'ASan flagged heap-use-after-free in main.cpp',
    category: 'M2',
    time: '2 h ago',
  },
  {
    id: 'act_2',
    kind: 'practice' as const,
    title: 'Practice question solved',
    detail: 'Off-by-one loop bounds — Medium difficulty',
    category: 'M4',
    time: '5 h ago',
  },
  {
    id: 'act_3',
    kind: 'analysis' as const,
    title: 'Uninitialized variable detected',
    detail: 'GCC -Wuninitialized warning on scores.cpp',
    category: 'M7',
    time: 'Yesterday',
  },
  {
    id: 'act_4',
    kind: 'achievement' as const,
    title: 'New personal best',
    detail: '4 questions solved in a single session',
    time: 'Yesterday',
  },
  {
    id: 'act_5',
    kind: 'practice' as const,
    title: 'Practice question missed',
    detail: 'Signed integer overflow range — Hard difficulty',
    category: 'M5',
    time: '2 days ago',
  },
  {
    id: 'act_6',
    kind: 'analysis' as const,
    title: 'Double-free pattern submitted',
    detail: 'ASan reported attempting double-free in buffer.cpp',
    category: 'M3',
    time: '3 days ago',
  },
];

export const MOCK_HISTORY = [
  { id: 'h1', date: 'Dec 6', category: 'M4', difficulty: 'Medium', outcome: 'solved' as const, score: 100 },
  { id: 'h2', date: 'Dec 6', category: 'M2', difficulty: 'Hard', outcome: 'partial' as const, score: 60 },
  { id: 'h3', date: 'Dec 5', category: 'M7', difficulty: 'Medium', outcome: 'solved' as const, score: 100 },
  { id: 'h4', date: 'Dec 5', category: 'M8', difficulty: 'Easy', outcome: 'failed' as const, score: 20 },
  { id: 'h5', date: 'Dec 4', category: 'M4', difficulty: 'Hard', outcome: 'partial' as const, score: 50 },
  { id: 'h6', date: 'Dec 4', category: 'M6', difficulty: 'Easy', outcome: 'solved' as const, score: 100 },
];

/** Consistent with MOCK_CATEGORY_STATS: M4 is the weakest category. */
export const MOCK_RECOMMENDATION = {
  category: 'M4',
  title: 'Array Indexing Errors',
  reason:
    'Accuracy dropped to 41% — 13 of your last 20 flagged issues were out-of-bounds or off-by-one accesses. Targeted drills should lift this fastest.',
  accuracy: 41,
  suggested_difficulty: 'Medium',
};

/** Positive weekly accuracy deltas (percentage points). */
export const MOCK_IMPROVEMENTS = [
  { category: 'M4', delta: 18 },
  { category: 'M2', delta: 11 },
  { category: 'M6', delta: 7 },
  { category: 'M5', delta: 4 },
];

// ---------------------------------------------------------------------------
// Sample code for the Code Analyzer
// ---------------------------------------------------------------------------

export interface SampleCode {
  id: string;
  label: string;
  category: string | null;
  code: string;
}

export const SAMPLE_CODES: SampleCode[] = [
  {
    id: 'clean',
    label: 'Clean code (no issues expected)',
    category: null,
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> values = {4, 8, 15, 16, 23, 42};

    int sum = 0;
    for (int v : values) {
        sum += v;
    }

    std::cout << "Sum: " << sum << std::endl;
    return 0;
}
`,
  },
  {
    id: 'm1',
    label: 'Null Pointer Misuse (M1)',
    category: 'M1',
    code: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

int main() {
    Node* head = nullptr;

    // Walk the list without checking for null
    std::cout << head->value << std::endl;

    return 0;
}
`,
  },
  {
    id: 'm2',
    label: 'Dangling Pointer Misuse (M2)',
    category: 'M2',
    code: `#include <iostream>

int main() {
    int* data = new int[8];

    for (int i = 0; i < 8; i++) {
        data[i] = i * 2;
    }

    delete[] data;

    // Oops: data is used after the delete
    std::cout << data[0] << std::endl;

    return 0;
}
`,
  },
  {
    id: 'm3',
    label: 'Memory Ownership Error (M3)',
    category: 'M3',
    code: `#include <iostream>

int main() {
    int* buffer = new int(42);
    int* alias = buffer;

    delete buffer;
    delete alias;  // double free

    std::cout << "done" << std::endl;
    return 0;
}
`,
  },
  {
    id: 'm4',
    label: 'Array Indexing Error (M4)',
    category: 'M4',
    code: `#include <iostream>

int main() {
    int scores[5] = {90, 85, 77, 68, 94};

    // Off-by-one: goes from 0 to 5 inclusive
    for (int i = 0; i <= 5; i++) {
        std::cout << scores[i] << std::endl;
    }

    return 0;
}
`,
  },
  {
    id: 'm5',
    label: 'Integer Overflow (M5)',
    category: 'M5',
    code: `#include <iostream>
#include <climits>

int main() {
    int maxTemp = INT_MAX;

    // Adding one more overflows the signed 32-bit int
    int nextTemp = maxTemp + 1;

    std::cout << nextTemp << std::endl;
    return 0;
}
`,
  },
  {
    id: 'm6',
    label: 'Division Error (M6)',
    category: 'M6',
    code: `#include <iostream>

int main() {
    int total = 120;
    int parts = 0;

    // parts is zero at this point
    int average = total / parts;

    std::cout << average << std::endl;
    return 0;
}
`,
  },
  {
    id: 'm7',
    label: 'Uninitialized Variable (M7)',
    category: 'M7',
    code: `#include <iostream>

int main() {
    int total;
    int count = 3;

    // 'total' is never initialized before use
    for (int i = 1; i <= count; i++) {
        total += i;
    }

    std::cout << total << std::endl;
    return 0;
}
`,
  },
  {
    id: 'm8',
    label: 'Incorrect Type Conversion (M8)',
    category: 'M8',
    code: `#include <iostream>

int main() {
    double ratio = 7 / 2;         // integer division happens first
    int truncated = (int) 3.97;   // C-style cast truncates silently

    std::cout << ratio << std::endl;      // prints 3, not 3.5
    std::cout << truncated << std::endl;

    return 0;
}
`,
  },
];

// ---------------------------------------------------------------------------
// Mock question pool (Practice Arena)
// ---------------------------------------------------------------------------

/**
 * MOCK QUESTION POOL — for frontend development only.
 *
 * This is NOT the question-generation system. The real generator is the
 * Python backend (Qwen2.5-Coder-7B via Ollama) exposed through
 * POST /api/questions/generate. These fixtures simply let the UI be built
 * and demoed without a backend; `questionService.generateQuestion` swaps
 * them out automatically once an API base URL is configured.
 */
export const MOCK_QUESTIONS: GeneratedQuestion[] = [
  {
    question_id: 'mock_q_m1_easy',
    target_category: 'M1',
    difficulty: 'Easy',
    question:
      'The helper below can be called with a pointer that points to nothing. Which single guard technique, added at the top of the function, prevents a null-pointer crash?',
    cpp_code: `void printValue(const int* p) {
    std::cout << *p;
}`,
    expected_answer: 'null check',
    explanation:
      'A null check such as `if (p == nullptr) return;` (or `if (!p)`) ensures the pointer is valid before it is dereferenced. Dereferencing a null pointer is undefined behavior and typically crashes with a segmentation fault.',
    learning_objective:
      'Recognize when a pointer may be null and guard every dereference with an explicit check.',
  },
  {
    question_id: 'mock_q_m2_medium',
    target_category: 'M2',
    difficulty: 'Medium',
    question:
      'The program below compiles but is undefined at runtime. Which sanitizer names this exact defect, and what is the defect called?',
    cpp_code: `int* data = new int[5];
delete[] data;
std::cout << data[2];`,
    expected_answer: 'use after free',
    explanation:
      'AddressSanitizer reports a "heap-use-after-free": `data` is deleted and then read. After `delete[]`, the pointer dangles — the memory may already be reused, so the read is undefined behavior.',
    learning_objective:
      'Connect the dangling-pointer mental model to the concrete ASan report name for use-after-free.',
  },
  {
    question_id: 'mock_q_m2_hard',
    target_category: 'M2',
    difficulty: 'Hard',
    question:
      'Dangling pointers arise from manual `new`/`delete` ownership. Which standard-library family of wrappers makes this class of bug impossible by design?',
    cpp_code: '',
    expected_answer: 'smart pointer',
    explanation:
      'Smart pointers (`std::unique_ptr`, `std::shared_ptr`) tie lifetime to ownership through RAII: memory is released automatically exactly once when the owning object goes out of scope, so use-after-free cannot occur through normal use.',
    learning_objective:
      'Design resource ownership with RAII smart pointers instead of manual delete.',
  },
  {
    question_id: 'mock_q_m3_medium',
    target_category: 'M3',
    difficulty: 'Medium',
    question:
      'Two pointers refer to the same allocation and both owners call delete. What is the name of this defect?',
    cpp_code: `int* buffer = new int(42);
int* alias  = buffer;
delete buffer;
delete alias;`,
    expected_answer: 'double free',
    explanation:
      'This is a double free: the same allocation is returned to the allocator twice, corrupting heap metadata. ASan reports it as "attempting double-free". Raw-pointer aliasing without documented ownership is the root cause.',
    learning_objective:
      'Trace pointer aliasing to its ownership consequence and detect double-free patterns.',
  },
  {
    question_id: 'mock_q_m4_easy',
    target_category: 'M4',
    difficulty: 'Easy',
    question:
      'In the loop below, which is the first index that reads outside the array `scores`?',
    cpp_code: `int scores[5] = {90, 85, 77, 68, 94};
for (int i = 0; i <= 5; i++) {
    std::cout << scores[i];
}`,
    expected_answer: '5',
    explanation:
      'A 5-element array has valid indices 0–4. The condition `i <= 5` lets `i` reach 5, so `scores[5]` reads one element past the end — an off-by-one error. UBSan/ASan would flag an out-of-bounds read on that iteration.',
    learning_objective:
      'Relate array size, valid index range and loop bounds to spot off-by-one accesses.',
  },
  {
    question_id: 'mock_q_m4_medium',
    target_category: 'M4',
    difficulty: 'Medium',
    question:
      'Indexing one past the end because a loop uses `<=` instead of `<` has a general name. What is it?',
    cpp_code: '',
    expected_answer: 'off by one',
    explanation:
      'It is an off-by-one error: the boundary condition is shifted by exactly one. The idiomatic C++ loop `for (size_t i = 0; i < n; ++i)` encodes "n elements, indices 0..n-1" and avoids the trap.',
    learning_objective:
      'Name the off-by-one pattern and prefer loop idioms that make bounds obvious.',
  },
  {
    question_id: 'mock_q_m5_hard',
    target_category: 'M5',
    difficulty: 'Hard',
    question:
      '`int big = INT_MAX + 1;` — what does the C++ standard say about the behavior of this addition?',
    cpp_code: '',
    expected_answer: 'undefined behavior',
    explanation:
      'Signed integer overflow is undefined behavior in C++ — unlike unsigned arithmetic, which wraps. Compilers may assume it never happens and optimize accordingly, which is why UBSan reports "signed integer overflow" as a distinct trap.',
    learning_objective:
      'Understand why signed overflow is UB and choose wider types or checked arithmetic.',
  },
  {
    question_id: 'mock_q_m6_easy',
    target_category: 'M6',
    difficulty: 'Easy',
    question:
      '`parts` is 0 when the division below runs. Which runtime condition triggers undefined behavior here?',
    cpp_code: `int total = 120;
int parts = 0;
int average = total / parts;`,
    expected_answer: 'division by zero',
    explanation:
      'Integer division by zero is undefined behavior; on most platforms it traps (SIGFPE). UBSan detects it precisely as "division by zero". Guard the denominator before dividing.',
    learning_objective:
      'Always validate denominators — zero is reachable in real input even when it looks impossible.',
  },
  {
    question_id: 'mock_q_m7_medium',
    target_category: 'M7',
    difficulty: 'Medium',
    question:
      'The loop reads `total` before it ever receives a value. What is the technical term for reading `total` in this state?',
    cpp_code: `int total;
for (int i = 1; i <= 3; i++) {
    total += i;
}`,
    expected_answer: 'uninitialized',
    explanation:
      '`total` is read while uninitialized — its value is indeterminate (stack garbage). GCC warns with -Wuninitialized / -Wmaybe-uninitialized, and the program result is undefined. Fix: `int total = 0;`.',
    learning_objective:
      'Initialize every local before first read; recognize compiler uninitialized-use warnings.',
  },
  {
    question_id: 'mock_q_m8_easy',
    target_category: 'M8',
    difficulty: 'Easy',
    question:
      '`double ratio = 7 / 2;` — what value does `ratio` hold, and why?',
    cpp_code: '',
    expected_answer: '3',
    explanation:
      '`ratio` holds 3.0, not 3.5. Both operands are integers, so integer division runs first (7/2 == 3) and the truncated result is then converted to double. The conversion is correct — the misconception is assuming the assignment type drives the arithmetic.',
    learning_objective:
      'Predict when integer division truncates: operand types, not the target type, decide.',
  },
];
