import { useState } from 'react';
import { Download, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { Conversation } from '../types/app';

interface HistoryViewProps {
  conversations: Conversation[];
  saveConversations: boolean;
  onToggleSave: (enabled: boolean) => void;
  onOpenConversation: (id: string) => void;
  onNewConversation: () => void;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
}

const PAGE_SIZE = 5;

export default function HistoryView({
  conversations,
  saveConversations,
  onToggleSave,
  onOpenConversation,
  onNewConversation,
  onRenameConversation,
  onDeleteConversation,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');

  const filtered = conversations.filter((c) => c.title.toLowerCase().includes(query.trim().toLowerCase()));
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const exportFile = (format: 'json' | 'md') => {
    const content =
      format === 'json'
        ? JSON.stringify({ exportedAt: new Date().toISOString(), conversations }, null, 2)
        : conversations
            .map(
              (c) =>
                `## ${c.title} (${c.contextType})\n\n` +
                c.messages.map((m) => `**${m.role.toUpperCase()}**: ${m.content}`).join('\n\n')
            )
            .join('\n\n---\n\n');
    const blob = new Blob([content], { type: format === 'json' ? 'application/json' : 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `shadix-soul-history.${format}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">
            Conversation History
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {conversations.length} conversations &middot; Saving is {saveConversations ? 'enabled' : 'disabled'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportFile('json')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 dark:border-[#8B5CF6]/25 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => exportFile('md')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 dark:border-[#8B5CF6]/25 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export MD
          </button>
          <button
            type="button"
            onClick={onNewConversation}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-4 text-xs font-medium text-white hover:bg-[#7C3AED]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search conversations..."
              aria-label="Search conversations"
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
            />
          </div>
          <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={saveConversations}
              onChange={(e) => onToggleSave(e.target.checked)}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <span>Save history</span>
          </label>
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">No conversations match your search.</p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-[#8B5CF6]/15">
            {visible.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                {editingId === c.id ? (
                  <form
                    className="flex flex-1 items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (draftTitle.trim()) onRenameConversation(c.id, draftTitle.trim());
                      setEditingId(null);
                    }}
                  >
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      className="min-h-[40px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-[#8B5CF6]/30 dark:bg-[#080B14] dark:text-[#F1F5F9]"
                    />
                    <button type="submit" className="min-h-[40px] rounded-lg bg-[#8B5CF6] px-3 text-xs text-white">
                      Save
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenConversation(c.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-sm font-semibold text-slate-900 hover:text-[#7C3AED] dark:text-[#F1F5F9] dark:hover:text-[#00E5FF]">
                      {c.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {c.contextType} &middot; {c.messages.length} messages &middot; {c.updatedAt.slice(0, 10)}
                    </p>
                  </button>
                )}

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(c.id);
                      setDraftTitle(c.title);
                    }}
                    aria-label={`Rename '${c.title}'`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 dark:border-[#8B5CF6]/25 dark:text-slate-300"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteConversation(c.id)}
                    aria-label={`Delete '${c.title}'`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-rose-600 dark:border-[#8B5CF6]/25 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <div className="mt-4 flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`min-h-[38px] min-w-[38px] rounded-lg border text-xs font-medium ${
                  p === safePage
                    ? 'border-[#8B5CF6] bg-[#8B5CF6] text-white'
                    : 'border-slate-200 text-slate-600 dark:border-[#8B5CF6]/25 dark:text-slate-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
