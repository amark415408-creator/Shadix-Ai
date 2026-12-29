import { useState, type FormEvent } from 'react';
import { Pencil, Search, Trash2 } from 'lucide-react';
import {
  containsSensitiveData,
  filterMemories,
  MEMORY_CATEGORIES,
  type MemoryCategory,
  type MemoryItem,
} from '../utils/memory';

interface MemoryViewProps {
  memories: MemoryItem[];
  memoryEnabled: boolean;
  retentionDays: number;
  onToggleEnabled: (enabled: boolean) => void;
  onAddMemory: (item: Omit<MemoryItem, 'id' | 'updatedAt' | 'source'>) => void;
  onUpdateMemory: (id: string, patch: Partial<MemoryItem>) => void;
  onDeleteMemory: (id: string) => void;
}

export default function MemoryView({
  memories,
  memoryEnabled,
  retentionDays,
  onToggleEnabled,
  onAddMemory,
  onUpdateMemory,
  onDeleteMemory,
}: MemoryViewProps) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<MemoryCategory>('fact');
  const [keyLabel, setKeyLabel] = useState('');
  const [value, setValue] = useState('');
  const [importance, setImportance] = useState(3);
  const [error, setError] = useState('');

  const filtered = filterMemories(memories, search, filterCat);

  const resetForm = () => {
    setEditingId(null);
    setCategory('fact');
    setKeyLabel('');
    setValue('');
    setImportance(3);
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!keyLabel.trim() || !value.trim()) {
      setError('Both memory label and value are required.');
      return;
    }
    if (containsSensitiveData(`${keyLabel} ${value}`)) {
      setError('Blocked: do not store passwords, API keys, card numbers, or government IDs in memory.');
      return;
    }
    if (editingId) {
      onUpdateMemory(editingId, {
        category,
        key: keyLabel.trim(),
        value: value.trim(),
        importance,
        source: 'manual_edit',
        updatedAt: new Date().toISOString().slice(0, 10),
      });
    } else {
      onAddMemory({
        category,
        key: keyLabel.trim(),
        value: value.trim(),
        importance,
        active: true,
      });
    }
    resetForm();
  };

  const startEdit = (m: MemoryItem) => {
    setEditingId(m.id);
    setCategory(m.category);
    setKeyLabel(m.key);
    setValue(m.value);
    setImportance(m.importance);
    setError('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">Persistent Memory</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Stored separately from conversation history &middot; Retention policy: {retentionDays > 0 ? `${retentionDays} days` : 'Unlimited'}
          </p>
        </div>
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 dark:border-[#8B5CF6]/25 dark:bg-[#17142B] dark:text-[#F1F5F9]">
          <input
            type="checkbox"
            checked={memoryEnabled}
            onChange={(e) => onToggleEnabled(e.target.checked)}
            className="h-4 w-4 accent-[#8B5CF6]"
          />
          <span>Memory Enabled</span>
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <h2 className="mb-4 font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">
            {editingId ? 'Edit Memory' : 'Add Memory'}
          </h2>
          {error && (
            <div className="mb-4 rounded-lg border border-rose-400/50 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200" role="alert">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MemoryCategory)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              >
                {MEMORY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Label</span>
              <input
                type="text"
                value={keyLabel}
                onChange={(e) => setKeyLabel(e.target.value)}
                required
                maxLength={120}
                placeholder="e.g. Preferred language"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
            </label>
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Value</span>
              <textarea
                rows={3}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                maxLength={2000}
                placeholder="Fact or preference to remember..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
            </label>
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Importance ({importance}/5)</span>
              <input
                type="range"
                min={1}
                max={5}
                value={importance}
                onChange={(e) => setImportance(Number(e.target.value))}
                className="w-full accent-[#8B5CF6]"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="min-h-[44px] flex-1 rounded-lg bg-[#8B5CF6] text-sm font-medium text-white transition-colors hover:bg-[#7C3AED]"
              >
                {editingId ? 'Update Memory' : 'Save Memory'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm text-slate-700 dark:border-[#8B5CF6]/25 dark:text-slate-300"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search memories..."
                aria-label="Search memories"
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
            </div>
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              aria-label="Filter memory category"
              className="min-h-[42px] rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
            >
              <option value="all">All categories</option>
              {MEMORY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">No matching memories found.</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-[#8B5CF6]/15">
              {filtered.map((m) => (
                <li key={m.id} className="flex items-start justify-between gap-4 py-4">
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-[#F1F5F9]">{m.key}</p>
                    <p className="break-words text-sm text-slate-600 dark:text-slate-300">{m.value}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {m.category} &middot; Importance {m.importance}/5 &middot; Updated {m.updatedAt}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(m)}
                      aria-label={`Edit '${m.key}'`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#8B5CF6] dark:border-[#8B5CF6]/25 dark:text-slate-300"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMemory(m.id)}
                      aria-label={`Delete '${m.key}'`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:border-rose-400 dark:border-[#8B5CF6]/25 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
