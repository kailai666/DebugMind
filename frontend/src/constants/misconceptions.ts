export interface MisconceptionMeta {
  id: string;
  name: string;
  short: string;
  description: string;
  badge: string;
  hex: string;
}

export const MISCONCEPTIONS: MisconceptionMeta[] = [
  { id: 'M1', name: 'Null Pointer Misuse', short: 'Null Pointer', description: 'Dereferencing pointers that may be null without a guard.', badge: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300', hex: '#22d3ee' },
  { id: 'M2', name: 'Dangling Pointer Misuse', short: 'Dangling Pointer', description: 'Using pointers to memory whose lifetime has ended.', badge: 'border-rose-500/30 bg-rose-500/10 text-rose-300', hex: '#fb7185' },
  { id: 'M3', name: 'Memory Ownership Errors', short: 'Ownership', description: 'Memory leaks, double frees and unclear ownership.', badge: 'border-violet-500/30 bg-violet-500/10 text-violet-300', hex: '#a78bfa' },
  { id: 'M4', name: 'Array Indexing Errors', short: 'Array Indexing', description: 'Out-of-bounds array access and incorrect index calculations.', badge: 'border-amber-500/30 bg-amber-500/10 text-amber-300', hex: '#fbbf24' },
  { id: 'M5', name: 'Integer Overflow', short: 'Integer Overflow', description: 'Arithmetic exceeding the representable integer range.', badge: 'border-orange-500/30 bg-orange-500/10 text-orange-300', hex: '#fb923c' },
  { id: 'M6', name: 'Division Errors', short: 'Division', description: 'Division by zero and incorrect integer division.', badge: 'border-sky-500/30 bg-sky-500/10 text-sky-300', hex: '#38bdf8' },
  { id: 'M7', name: 'Uninitialized Variable Usage', short: 'Uninitialized', description: 'Reading variables before assigning a valid value.', badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300', hex: '#34d399' },
  { id: 'M8', name: 'Incorrect Type Conversion', short: 'Type Conversion', description: 'Lossy casts and unintended narrowing conversions.', badge: 'border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300', hex: '#e879f9' },
  { id: 'M9', name: 'Off-by-One Errors', short: 'Off-by-One', description: 'Using loop or index boundaries that are one position too high or too low.', badge: 'border-lime-500/30 bg-lime-500/10 text-lime-300', hex: '#a3e635' },
  { id: 'M10', name: 'Incorrect Loop Control', short: 'Loop Control', description: 'Incorrect loop conditions, updates or termination logic.', badge: 'border-teal-500/30 bg-teal-500/10 text-teal-300', hex: '#2dd4bf' },
  { id: 'M11', name: 'Incorrect Conditional Logic', short: 'Conditionals', description: 'Incorrect boolean conditions or branching logic.', badge: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300', hex: '#818cf8' },
  { id: 'M12', name: 'Operator Precedence Misunderstanding', short: 'Precedence', description: 'Misinterpreting the order in which operators are evaluated.', badge: 'border-pink-500/30 bg-pink-500/10 text-pink-300', hex: '#f472b6' },
  { id: 'M13', name: 'Function Parameter and Argument Errors', short: 'Parameters', description: 'Incorrect function arguments, parameter order or parameter types.', badge: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-300', hex: '#facc15' },
  { id: 'M14', name: 'Reference Misuse', short: 'References', description: 'Incorrect reference binding, lifetime or modification assumptions.', badge: 'border-purple-500/30 bg-purple-500/10 text-purple-300', hex: '#c084fc' },
  { id: 'M15', name: 'Iterator Misuse', short: 'Iterators', description: 'Invalid iterator operations, invalidation or boundary mistakes.', badge: 'border-blue-500/30 bg-blue-500/10 text-blue-300', hex: '#60a5fa' },
  { id: 'M16', name: 'Incorrect STL Container Usage', short: 'STL Containers', description: 'Choosing or using standard library containers incorrectly.', badge: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200', hex: '#67e8f9' },
  { id: 'M17', name: 'Recursion Errors', short: 'Recursion', description: 'Incorrect base cases, recursive progress or termination.', badge: 'border-red-500/30 bg-red-500/10 text-red-300', hex: '#f87171' },
  { id: 'M18', name: 'Incorrect String Handling', short: 'Strings', description: 'Incorrect string operations, termination or buffer handling.', badge: 'border-green-500/30 bg-green-500/10 text-green-300', hex: '#4ade80' },
];

export function getMisconception(id: string | null | undefined): MisconceptionMeta | undefined {
  return MISCONCEPTIONS.find((m) => m.id === id);
}
