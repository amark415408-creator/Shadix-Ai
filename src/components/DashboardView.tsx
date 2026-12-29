import { ArrowRight, Code2, FileCode2, Heart, MessageSquare, Mic, Sparkles } from 'lucide-react';
import HolographicAvatar from './HolographicAvatar';
import { getEmotionMeta } from '../utils/sentiment';
import type { AppView, ShadixState } from '../types/app';

interface DashboardViewProps {
  state: ShadixState;
  phpFileCount: number;
  onNavigate: (view: AppView) => void;
  onOpenConversation: (id: string) => void;
}

export default function DashboardView({ state, phpFileCount, onNavigate, onOpenConversation }: DashboardViewProps) {
  const emotionMeta = getEmotionMeta(state.emotion.activeState);
  const totalMessages = state.conversations.reduce((acc, c) => acc + c.messages.length, 0);
  const activeMemories = state.memories.filter((m) => m.active).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">
            Welcome, {state.user.displayName}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Response state: {emotionMeta.label} &middot; Provider: {state.adminSettings.aiProvider} (local preview) &middot; {phpFileCount} PHP/SQL files ready
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#7C3AED]"
        >
          Open Chat
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Stat row with tabular numerals */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Saved Conversations', value: state.conversations.length },
          { label: 'Total Messages', value: totalMessages },
          { label: 'Active Memories', value: activeMemories },
          { label: 'PHP Package Files', value: phpFileCount },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-[#F1F5F9]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Recent conversations */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">
              Recent Conversations
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-[#7C3AED] hover:underline dark:text-[#00E5FF]"
            >
              View all
            </button>
          </div>

          {state.conversations.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">No saved conversations yet.</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-[#8B5CF6]/15">
              {state.conversations.slice(0, 5).map((conv) => (
                <li key={conv.id}>
                  <button
                    type="button"
                    onClick={() => onOpenConversation(conv.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-[#7C3AED] dark:hover:text-[#00E5FF]"
                  >
                    <span className="truncate text-sm font-medium text-slate-900 dark:text-[#F1F5F9]">{conv.title}</span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {conv.contextType} &middot; {conv.messages.length} msg
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Holographic avatar & quick actions */}
        <section className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <HolographicAvatar
            emotionState={state.emotion.activeState}
            glowSync={state.emotion.avatarGlowSync}
            reducedMotion={state.user.reducedMotion}
            size="md"
          />
          <div className="mt-4 space-y-1">
            <p className="font-display text-base font-semibold text-slate-900 dark:text-[#F1F5F9]">
              {emotionMeta.label} State
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulated conversational tone — never real feelings or consciousness.
            </p>
          </div>
          <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
            {[
              { view: 'voice' as AppView, icon: Mic, label: 'Voice' },
              { view: 'memory' as AppView, icon: Sparkles, label: 'Memory' },
              { view: 'emotions' as AppView, icon: Heart, label: 'Tone' },
              { view: 'code' as AppView, icon: Code2, label: 'Code' },
              { view: 'chat' as AppView, icon: MessageSquare, label: 'Chat' },
              { view: 'source' as AppView, icon: FileCode2, label: 'PHP Files' },
            ].map(({ view, icon: Icon, label }) => (
              <button
                key={view}
                type="button"
                onClick={() => onNavigate(view)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-[#8B5CF6] dark:border-[#8B5CF6]/25 dark:text-slate-200 dark:hover:border-[#00E5FF]"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
