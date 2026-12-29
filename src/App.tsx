import { useEffect, useState } from 'react';
import {
  Code2,
  FileCode2,
  Heart,
  History,
  LayoutDashboard,
  MessageSquare,
  Mic,
  Moon,
  Settings,
  Shield,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { shadixFiles } from 'virtual:shadix-source';
import LandingView from './components/LandingView';
import AuthModal from './components/AuthModal';
import DashboardView from './components/DashboardView';
import ChatView from './components/ChatView';
import VoiceView from './components/VoiceView';
import MemoryView from './components/MemoryView';
import EmotionsView from './components/EmotionsView';
import HistoryView from './components/HistoryView';
import CodeView from './components/CodeView';
import ProfileSettingsView from './components/ProfileSettingsView';
import AdminView from './components/AdminView';
import SourceExplorerView from './components/SourceExplorerView';
import { SEED_STATE } from './data/seed';
import type { AdminSettings, AppView, ChatMessage, ShadixState } from './types/app';

const STORAGE_KEY = 'shadix_soul_state_v1';

function loadInitialState(): ShadixState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ShadixState>;
      return {
        ...SEED_STATE,
        ...parsed,
        user: { ...SEED_STATE.user, ...(parsed.user ?? {}) },
        emotion: { ...SEED_STATE.emotion, ...(parsed.emotion ?? {}) },
        voice: { ...SEED_STATE.voice, ...(parsed.voice ?? {}) },
        adminSettings: { ...SEED_STATE.adminSettings, ...(parsed.adminSettings ?? {}) },
      };
    }
  } catch {
    // ignore storage errors
  }
  return SEED_STATE;
}

const SIDEBAR_ITEMS: Array<{ id: AppView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'chat', label: 'AI Chat', icon: MessageSquare },
  { id: 'voice', label: 'Voice', icon: Mic },
  { id: 'memory', label: 'Memory', icon: Sparkles },
  { id: 'emotions', label: 'Emotions', icon: Heart },
  { id: 'history', label: 'History', icon: History },
  { id: 'code', label: 'Code', icon: Code2 },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'admin', label: 'Admin', icon: Shield },
  { id: 'source', label: 'PHP Source', icon: FileCode2 },
];

const MOBILE_BOTTOM_ITEMS: Array<{ id: AppView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'voice', label: 'Voice', icon: Mic },
  { id: 'memory', label: 'Memory', icon: Sparkles },
  { id: 'source', label: 'PHP', icon: FileCode2 },
];

export default function App() {
  const [state, setState] = useState<ShadixState>(loadInitialState);
  const [view, setView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'dashboard' : 'landing';
  });
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.user.theme === 'dark');
    document.body.classList.toggle('reduced-motion', state.user.reducedMotion);
  }, [state.user.theme, state.user.reducedMotion]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, theme: prev.user.theme === 'dark' ? 'light' : 'dark' },
    }));
  };

  const handleAppendMessages = (convId: string, messages: ChatMessage[], firstPromptTitle?: string) => {
    setState((prev) => {
      const exists = prev.conversations.some((c) => c.id === convId);
      const now = new Date().toISOString();
      const updatedConversations = exists
        ? prev.conversations.map((c) =>
            c.id === convId ? { ...c, updatedAt: now, messages: [...c.messages, ...messages] } : c
          )
        : [
            {
              id: convId,
              title: firstPromptTitle || 'New Conversation',
              contextType: 'chat' as const,
              updatedAt: now,
              messages,
            },
            ...prev.conversations,
          ];
      return {
        ...prev,
        activeConversationId: convId,
        conversations: prev.user.saveConversations ? updatedConversations : prev.conversations,
      };
    });
  };

  const handleNewConversation = () => {
    const id = `conv-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      activeConversationId: id,
      conversations: [
        { id, title: 'New Conversation', contextType: 'chat', updatedAt: new Date().toISOString(), messages: [] },
        ...prev.conversations,
      ],
    }));
    setView('chat');
  };

  const handleUpdateAdminSettings = (patch: Partial<AdminSettings>, logSummary: string) => {
    setState((prev) => ({
      ...prev,
      adminSettings: { ...prev.adminSettings, ...patch },
      adminLogs: [
        {
          id: Date.now(),
          timeUtc: new Date().toISOString().replace('T', ' ').slice(0, 19),
          admin: prev.user.username,
          action: 'settings_update',
          summary: logSummary,
        },
        ...prev.adminLogs,
      ].slice(0, 40),
    }));
  };

  if (view === 'landing') {
    return (
      <>
        <LandingView
          onEnterApp={() => setView('dashboard')}
          onOpenAuth={(mode) => setAuthModalMode(mode)}
          onOpenSource={() => setView('source')}
          emotionState={state.emotion.activeState}
          phpFileCount={shadixFiles.length}
        />
        {authModalMode && (
          <AuthModal
            initialMode={authModalMode}
            onClose={() => setAuthModalMode(null)}
            onSuccess={(u) => {
              setState((prev) => ({
                ...prev,
                authenticated: true,
                user: { ...prev.user, displayName: u.displayName, username: u.username, email: u.email },
              }));
              setAuthModalMode(null);
              setView('dashboard');
            }}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900 dark:bg-[#080B14] dark:text-[#F1F5F9]">
      <div className="grid min-h-screen md:grid-cols-[248px_minmax(0,1fr)]">
        {/* Desktop Sidebar */}
        <aside className="hidden border-r border-slate-200 bg-white md:sticky md:top-0 md:flex md:h-screen md:flex-col md:p-4 dark:border-[#8B5CF6]/20 dark:bg-[#0E101E]">
          <button
            type="button"
            onClick={() => setView('landing')}
            className="px-3 py-2 text-left"
          >
            <span className="block font-display text-lg font-bold tracking-wide text-slate-900 dark:text-[#F1F5F9]">
              SHADIX SOUL
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
              Intelligence Beyond Imagination
            </span>
          </button>

          <nav className="mt-5 flex flex-1 flex-col gap-0.5 overflow-y-auto" aria-label="Workspace navigation">
            {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[40px] items-center gap-3 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#8B5CF6]/15 text-[#7C3AED] dark:bg-[#8B5CF6]/20 dark:text-[#00E5FF]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#8B5CF6]/10 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-slate-200 pt-3 dark:border-[#8B5CF6]/20">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-[#8B5CF6] dark:border-[#8B5CF6]/25 dark:text-slate-200"
            >
              {state.user.theme === 'dark' ? <Sun className="h-3.5 w-3.5" aria-hidden="true" /> : <Moon className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{state.user.theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</span>
            </button>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-col">
          {/* Mobile Compact Top Bar (<= 52px) */}
          <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md md:hidden dark:border-[#8B5CF6]/20 dark:bg-[#080B14]/90">
            <button
              type="button"
              onClick={() => setView('landing')}
              className="font-display text-base font-bold tracking-wide text-slate-900 dark:text-[#F1F5F9]"
            >
              SHADIX SOUL
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 dark:border-[#8B5CF6]/25 dark:text-slate-200"
              >
                {state.user.theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => setView('settings')}
                aria-label="Open settings"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 dark:border-[#8B5CF6]/25 dark:text-slate-200"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 sm:px-6 md:px-8 md:py-7 md:pb-8">
            {view === 'dashboard' && (
              <DashboardView
                state={state}
                phpFileCount={shadixFiles.length}
                onNavigate={setView}
                onOpenConversation={(id) => {
                  setState((prev) => ({ ...prev, activeConversationId: id }));
                  setView('chat');
                }}
              />
            )}
            {view === 'chat' && (
              <ChatView
                conversations={state.conversations}
                activeConversationId={state.activeConversationId}
                memories={state.memories}
                memoryEnabled={state.user.memoryEnabled}
                saveConversations={state.user.saveConversations}
                emotion={state.emotion}
                aiProvider={state.adminSettings.aiProvider}
                ollamaBaseUrl={state.adminSettings.ollamaBaseUrl}
                ollamaModel={state.adminSettings.ollamaModel}
                onSelectConversation={(id) => setState((prev) => ({ ...prev, activeConversationId: id }))}
                onNewConversation={handleNewConversation}
                onAppendMessages={handleAppendMessages}
                onUpdateEmotionState={(activeState) =>
                  setState((prev) => ({ ...prev, emotion: { ...prev.emotion, activeState } }))
                }
              />
            )}
            {view === 'voice' && (
              <VoiceView
                voice={state.voice}
                emotionState={state.emotion.activeState}
                reducedMotion={state.user.reducedMotion}
                onUpdateVoice={(patch) => setState((prev) => ({ ...prev, voice: { ...prev.voice, ...patch } }))}
              />
            )}
            {view === 'memory' && (
              <MemoryView
                memories={state.memories}
                memoryEnabled={state.user.memoryEnabled}
                retentionDays={state.adminSettings.memoryRetentionDays}
                onToggleEnabled={(memoryEnabled) =>
                  setState((prev) => ({ ...prev, user: { ...prev.user, memoryEnabled } }))
                }
                onAddMemory={(item) =>
                  setState((prev) => ({
                    ...prev,
                    memories: [
                      {
                        ...item,
                        id: `mem-${Date.now()}`,
                        source: 'explicit_user',
                        updatedAt: new Date().toISOString().slice(0, 10),
                      },
                      ...prev.memories,
                    ],
                  }))
                }
                onUpdateMemory={(id, patch) =>
                  setState((prev) => ({
                    ...prev,
                    memories: prev.memories.map((m) => (m.id === id ? { ...m, ...patch } : m)),
                  }))
                }
                onDeleteMemory={(id) =>
                  setState((prev) => ({ ...prev, memories: prev.memories.filter((m) => m.id !== id) }))
                }
              />
            )}
            {view === 'emotions' && (
              <EmotionsView
                emotion={state.emotion}
                reducedMotion={state.user.reducedMotion}
                onUpdateEmotion={(patch) =>
                  setState((prev) => ({ ...prev, emotion: { ...prev.emotion, ...patch } }))
                }
                onResetEmotion={() =>
                  setState((prev) => ({
                    ...prev,
                    emotion: {
                      activeState: prev.adminSettings.defaultEmotionState,
                      responseTone: 'balanced',
                      intensity: 60,
                      autoSentimentDetect: false,
                      showEmotionIndicator: true,
                      avatarGlowSync: true,
                    },
                  }))
                }
              />
            )}
            {view === 'history' && (
              <HistoryView
                conversations={state.conversations}
                saveConversations={state.user.saveConversations}
                onToggleSave={(saveConversations) =>
                  setState((prev) => ({ ...prev, user: { ...prev.user, saveConversations } }))
                }
                onOpenConversation={(id) => {
                  setState((prev) => ({ ...prev, activeConversationId: id }));
                  setView('chat');
                }}
                onNewConversation={handleNewConversation}
                onRenameConversation={(id, title) =>
                  setState((prev) => ({
                    ...prev,
                    conversations: prev.conversations.map((c) => (c.id === id ? { ...c, title } : c)),
                  }))
                }
                onDeleteConversation={(id) =>
                  setState((prev) => ({
                    ...prev,
                    conversations: prev.conversations.filter((c) => c.id !== id),
                    activeConversationId: prev.activeConversationId === id ? null : prev.activeConversationId,
                  }))
                }
              />
            )}
            {view === 'code' && <CodeView defaultLanguage={state.user.defaultCodeLanguage} />}
            {view === 'profile' && (
              <ProfileSettingsView
                mode="profile"
                user={state.user}
                onUpdateUser={(patch) => setState((prev) => ({ ...prev, user: { ...prev.user, ...patch } }))}
              />
            )}
            {view === 'settings' && (
              <ProfileSettingsView
                mode="settings"
                user={state.user}
                onUpdateUser={(patch) => setState((prev) => ({ ...prev, user: { ...prev.user, ...patch } }))}
              />
            )}
            {view === 'admin' && (
              <AdminView
                settings={state.adminSettings}
                users={state.adminUsers}
                logs={state.adminLogs}
                conversationCount={state.conversations.length}
                memoryCount={state.memories.length}
                onUpdateSettings={handleUpdateAdminSettings}
                onToggleUserStatus={(userId) =>
                  setState((prev) => {
                    const target = prev.adminUsers.find((u) => u.id === userId);
                    if (!target) return prev;
                    const nextStatus = target.status === 'active' ? 'suspended' : 'active';
                    return {
                      ...prev,
                      adminUsers: prev.adminUsers.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
                      adminLogs: [
                        {
                          id: Date.now(),
                          timeUtc: new Date().toISOString().replace('T', ' ').slice(0, 19),
                          admin: prev.user.username,
                          action: nextStatus === 'suspended' ? 'user_suspend' : 'user_activate',
                          summary: `Set ${target.username} status to ${nextStatus}`,
                        },
                        ...prev.adminLogs,
                      ],
                    };
                  })
                }
              />
            )}
            {view === 'source' && <SourceExplorerView />}
          </main>
        </div>
      </div>

      {/* Mobile Fixed Bottom Navigation (compact <= 60px, total sticky <= 15% of 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-[60px] grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe md:hidden dark:border-[#8B5CF6]/20 dark:bg-[#0E101E]/95"
      >
        {MOBILE_BOTTOM_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                active ? 'text-[#7C3AED] dark:text-[#00E5FF]' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
