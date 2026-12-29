export type MemoryCategory = 'preference' | 'fact' | 'goal' | 'workflow' | 'language' | 'note';

export interface MemoryItem {
  id: string;
  category: MemoryCategory;
  key: string;
  value: string;
  importance: number;
  active: boolean;
  updatedAt: string;
  source: 'explicit_user' | 'manual_edit';
}

export const MEMORY_CATEGORIES: MemoryCategory[] = [
  'preference',
  'fact',
  'goal',
  'workflow',
  'language',
  'note',
];

const SENSITIVE_PATTERNS: RegExp[] = [
  /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/,
  /\b(?:password|passwd|api[\s_-]?key|secret[\s_-]?key|cvv|ssn|aadhaar|pan\s*number)\s*[:=]/i,
  /\bsk-[A-Za-z0-9]{16,}\b/,
];

export function containsSensitiveData(text: string): boolean {
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(text));
}

export function filterMemories(items: MemoryItem[], query: string, category: string): MemoryItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (category && category !== 'all' && item.category !== category) return false;
    if (!q) return true;
    return (
      item.key.toLowerCase().includes(q) ||
      item.value.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}

export function retrieveRelevantMemories(items: MemoryItem[], prompt: string, limit = 4): MemoryItem[] {
  const tokens = prompt
    .toLowerCase()
    .split(/[^a-z0-9\u0900-\u097f]+/)
    .filter((t) => t.length >= 3);

  const scored = items
    .filter((m) => m.active)
    .map((item) => {
      const hay = `${item.key} ${item.value}`.toLowerCase();
      let score = item.importance * 0.5;
      if (item.category === 'language' || item.category === 'preference') {
        score += 1;
      }
      for (const token of tokens) {
        if (hay.includes(token)) score += 2;
      }
      return { item, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.item);
}
