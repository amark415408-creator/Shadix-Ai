import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Copy, Plus, RotateCcw, Send, Square } from 'lucide-react';
import { parseMarkdownBlocks } from '../utils/markdown';
import { retrieveRelevantMemories, type MemoryItem } from '../utils/memory';
import { detectEmotionFromText, getEmotionMeta, type EmotionStateId } from '../utils/sentiment';
import type { ChatMessage, Conversation, EmotionSettings } from '../types/app';

interface ChatViewProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  memories: MemoryItem[];
  memoryEnabled: boolean;
  saveConversations: boolean;
  emotion: EmotionSettings;
  aiProvider: 'ollama' | 'openai_compat' | 'disabled';
  ollamaBaseUrl: string;
  ollamaModel: string;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onAppendMessages: (conversationId: string, messages: ChatMessage[], firstPromptTitle?: string) => void;
  onUpdateEmotionState: (state: EmotionStateId) => void;
}

export default function ChatView({
  conversations,
  activeConversationId,
  memories,
  memoryEnabled,
  saveConversations,
  emotion,
  aiProvider,
  ollamaBaseUrl,
  ollamaModel,
  onNewConversation,
  onAppendMessages,
  onUpdateEmotionState,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const abortTimerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeConv = conversations.find((c) => c.id === activeConversationId) ?? conversations[0] ?? null;
  const emotionMeta = getEmotionMeta(emotion.activeState);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeConv?.messages.length, loading]);

  const stopGeneration = () => {
    if (abortTimerRef.current !== null) {
      window.clearTimeout(abortTimerRef.current);
      abortTimerRef.current = null;
    }
    setLoading(false);
  };

  const dispatchPrompt = (text: string, isRegenerate = false) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const convId = activeConv ? activeConv.id : `conv-${Date.now()}`;
    const detected = emotion.autoSentimentDetect ? detectEmotionFromText(trimmed) : null;
    const appliedState: EmotionStateId =
      detected && detected.confidence >= 0.65 ? detected.state : emotion.activeState;
    if (detected && detected.confidence >= 0.65) {
      onUpdateEmotionState(detected.state);
    }

    const usedMemories = memoryEnabled ? retrieveRelevantMemories(memories, trimmed, 3) : [];
    const memoryLabels = usedMemories.map((m) => m.key);

    const newMessages: ChatMessage[] = [];
    if (!isRegenerate) {
      newMessages.push({
        id: `m-${Date.now()}-u`,
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      });
    }

    setLoading(true);
    abortTimerRef.current = window.setTimeout(() => {
      const providerNote =
        aiProvider === 'disabled'
          ? 'AI generation is currently disabled in Admin Settings.'
          : aiProvider === 'ollama'
            ? `Live Ollama endpoint (${ollamaBaseUrl}, model \`${ollamaModel}\`) is not connected in this browser preview.`
            : 'External OpenAI-compatible provider is not configured on the server.';

      const replyContent = [
        `**Provider unavailable:** ${providerNote}`,
        '',
        'SHADIX SOUL never fabricates AI responses when the configured inference backend is offline. Deploy `shadix-soul/` on Apache/XAMPP with PHP 8+ and start Ollama locally (`ollama serve`) to stream live Hindi & English replies.',
        '',
        `Context prepared for this message — **State:** ${getEmotionMeta(appliedState).label} · **Tone:** ${emotion.responseTone} · **Matched memories:** ${memoryLabels.length > 0 ? memoryLabels.join(', ') : 'None'}.`,
      ].join('\n');

      newMessages.push({
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        emotionState: appliedState,
        memoriesUsed: memoryLabels,
        content: replyContent,
        createdAt: new Date().toISOString(),
      });

      onAppendMessages(convId, newMessages, activeConv ? undefined : trimmed.slice(0, 64));
      setLoading(false);
      abortTimerRef.current = null;
    }, 320);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input;
    setInput('');
    dispatchPrompt(text, false);
  };

  const handleRegenerate = () => {
    if (!activeConv || loading) return;
    const lastUser = [...activeConv.messages].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      dispatchPrompt(lastUser.content, true);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex h-[calc(100dvh-132px)] flex-col gap-3 md:h-[calc(100dvh-92px)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-[#F1F5F9]">AI Chat</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {emotion.showEmotionIndicator ? `State: ${emotionMeta.label} · ` : ''}
            Provider: {aiProvider} (offline in preview) &middot; Saving: {saveConversations ? 'On' : 'Off'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={!activeConv || loading}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 disabled:opacity-40 dark:border-[#8B5CF6]/25 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Regenerate
          </button>
          <button
            type="button"
            onClick={onNewConversation}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 dark:border-[#00E5FF]/35 dark:text-[#F1F5F9]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New
          </button>
        </div>
      </div>

      {/* Honest provider banner */}
      <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200" role="status">
        No live AI provider is connected inside this browser preview. Messages still test sentiment detection, memory retrieval, Markdown rendering, and history persistence without fabricating replies.
      </div>

      {/* Message stream */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/55"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {!activeConv || activeConv.messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="font-display text-base font-medium text-slate-800 dark:text-[#F1F5F9]">
              Start a conversation in English or Hindi
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
              Try asking about PHP PDO, MySQL schema, or typing &ldquo;How do I configure Ollama?&rdquo; to see relevant memories matched automatically.
            </p>
          </div>
        ) : (
          activeConv.messages.map((msg) => {
            const isUser = msg.role === 'user';
            const blocks = parseMarkdownBlocks(msg.content);
            return (
              <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%] ${
                    isUser
                      ? 'bg-[#8B5CF6] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-900 dark:border-[#8B5CF6]/20 dark:bg-[#080B14] dark:text-[#F1F5F9]'
                  }`}
                >
                  <div className="space-y-2.5">
                    {blocks.map((block, idx) =>
                      block.type === 'code' ? (
                        <div key={idx} className="overflow-hidden rounded-xl border border-slate-700/60 bg-[#05070D]">
                          <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-[11px] text-slate-400">
                            <span>{block.lang}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(`${msg.id}-${idx}`, block.content)}
                              className="hover:text-[#00E5FF]"
                            >
                              {copiedId === `${msg.id}-${idx}` ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                          <pre className="overflow-x-auto p-3 font-mono text-xs text-slate-200">
                            <code>{block.content}</code>
                          </pre>
                        </div>
                      ) : (
                        <p key={idx} className="whitespace-pre-wrap break-words">
                          {block.content.split(/(\*\*[^*]+\*\*|`[^`\n]+`)/g).map((part, pIdx) => {
                            if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
                              return <strong key={pIdx}>{part.slice(2, -2)}</strong>;
                            }
                            if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
                              return (
                                <code
                                  key={pIdx}
                                  className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[0.88em] dark:bg-slate-800/80"
                                >
                                  {part.slice(1, -1)}
                                </code>
                              );
                            }
                            return part;
                          })}
                        </p>
                      )
                    )}
                  </div>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="inline-flex items-center gap-1 hover:text-[#7C3AED] dark:hover:text-[#00E5FF]"
                    aria-label={`Copy message ${msg.id}`}
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    {copiedId === msg.id ? 'Copied' : 'Copy'}
                  </button>
                  {msg.emotionState && <span>&middot; {getEmotionMeta(msg.emotionState).label}</span>}
                  {msg.memoriesUsed && msg.memoriesUsed.length > 0 && (
                    <span>&middot; Memories: {msg.memoriesUsed.length}</span>
                  )}
                </div>
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-block h-2 w-2 rounded-full bg-[#00E5FF]" />
            <span>Checking configured provider &amp; matching memories...</span>
          </div>
        )}
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <label htmlFor="chat-composer-input" className="sr-only">
          Type a message
        </label>
        <input
          id="chat-composer-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message in English or Hindi..."
          className="min-h-[46px] flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-[#00E5FF] dark:border-[#8B5CF6]/30 dark:bg-[#17142B] dark:text-[#F1F5F9]"
        />
        {loading ? (
          <button
            type="button"
            onClick={stopGeneration}
            className="inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-700 dark:border-[#8B5CF6]/35 dark:text-[#F1F5F9]"
          >
            <Square className="h-4 w-4" aria-hidden="true" />
            Stop
          </button>
        ) : (
          <button
            type="submit"
            className="inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl bg-[#8B5CF6] px-5 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Send
          </button>
        )}
      </form>
    </div>
  );
}
