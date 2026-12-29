import { useState } from 'react';
import { EMOTION_STATES, type EmotionStateId } from '../utils/sentiment';
import type { AdminAuditLog, AdminSettings, AdminUserRecord } from '../types/app';

interface AdminViewProps {
  settings: AdminSettings;
  users: AdminUserRecord[];
  logs: AdminAuditLog[];
  conversationCount: number;
  memoryCount: number;
  onUpdateSettings: (patch: Partial<AdminSettings>, logSummary: string) => void;
  onToggleUserStatus: (userId: number) => void;
}

export default function AdminView({
  settings,
  users,
  logs,
  conversationCount,
  memoryCount,
  onUpdateSettings,
  onToggleUserStatus,
}: AdminViewProps) {
  const [tab, setTab] = useState<'overview' | 'users' | 'system' | 'logs'>('overview');
  const [testNotice, setTestNotice] = useState('');

  const handleTestOllama = () => {
    setTestNotice(
      `Browser preview cannot reach local ${settings.ollamaBaseUrl}. When deployed under Apache/XAMPP PHP 8+, admin/settings.php runs OllamaService::testConnection() via server-side PHP cURL.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">Admin Panel</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Role-based console &middot; Private user conversations remain hidden by design
          </p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]" role="tablist">
          {([
            ['overview', 'Overview'],
            ['users', 'Users'],
            ['system', 'AI & Policies'],
            ['logs', 'Logs'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`min-h-[36px] rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                tab === id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#8B5CF6] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Users', value: users.length },
              { label: 'Suspended', value: users.filter((u) => u.status === 'suspended').length },
              { label: 'Conversations', value: conversationCount },
              { label: 'Memories', value: memoryCount },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
                <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
                <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-[#F1F5F9]">{s.value}</p>
              </div>
            ))}
          </div>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">Privacy Safeguard</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Admin views manage policy limits, user status, maintenance mode, and AI provider connectivity without displaying private chat transcripts or personal memory values.
            </p>
          </section>
        </div>
      )}

      {tab === 'users' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-[#8B5CF6]/20 dark:text-slate-400">
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Last Login</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#8B5CF6]/15">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-[#F1F5F9]">{u.username}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.role}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{u.status}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">{u.lastLoginAt}</td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'admin' ? (
                      <button
                        type="button"
                        onClick={() => onToggleUserStatus(u.id)}
                        className={`min-h-[36px] rounded-lg border px-3 text-xs font-medium ${
                          u.status === 'active'
                            ? 'border-rose-400/40 text-rose-600 dark:text-rose-400'
                            : 'border-[#00E5FF]/40 text-slate-800 dark:text-[#00E5FF]'
                        }`}
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'system' && (
        <section className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          {testNotice && (
            <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200" role="status">
              {testNotice}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>AI Provider</span>
              <select
                value={settings.aiProvider}
                onChange={(e) =>
                  onUpdateSettings(
                    { aiProvider: e.target.value as AdminSettings['aiProvider'] },
                    `Changed AI provider to ${e.target.value}`
                  )
                }
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              >
                <option value="ollama">Ollama (Optional Local)</option>
                <option value="openai_compat">OpenAI-Compatible API</option>
                <option value="disabled">Disabled</option>
              </select>
            </label>
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Default Emotion State</span>
              <select
                value={settings.defaultEmotionState}
                onChange={(e) =>
                  onUpdateSettings(
                    { defaultEmotionState: e.target.value as EmotionStateId },
                    `Default emotion state set to ${e.target.value}`
                  )
                }
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              >
                {EMOTION_STATES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Ollama Server URL</span>
              <input
                type="url"
                value={settings.ollamaBaseUrl}
                onChange={(e) => onUpdateSettings({ ollamaBaseUrl: e.target.value }, 'Updated Ollama server URL')}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
            </label>
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Ollama Model</span>
              <input
                type="text"
                value={settings.ollamaModel}
                onChange={(e) => onUpdateSettings({ ollamaModel: e.target.value }, `Updated Ollama model to ${e.target.value}`)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Memory Retention (days)</span>
              <input
                type="number"
                min={0}
                max={3650}
                value={settings.memoryRetentionDays}
                onChange={(e) =>
                  onUpdateSettings(
                    { memoryRetentionDays: Math.max(0, Number(e.target.value) || 0) },
                    `Memory retention set to ${e.target.value} days`
                  )
                }
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 font-mono text-sm tabular-nums text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
            </label>
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Max Memories / User</span>
              <input
                type="number"
                min={10}
                max={2000}
                value={settings.maxMemoriesPerUser}
                onChange={(e) =>
                  onUpdateSettings(
                    { maxMemoriesPerUser: Math.max(10, Number(e.target.value) || 150) },
                    `Max memories per user set to ${e.target.value}`
                  )
                }
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 font-mono text-sm tabular-nums text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
            </label>
          </div>

          <div className="space-y-2.5">
            <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) =>
                  onUpdateSettings(
                    { maintenanceMode: e.target.checked },
                    `Maintenance mode ${e.target.checked ? 'enabled' : 'disabled'}`
                  )
                }
                className="h-4 w-4 accent-[#8B5CF6]"
              />
              <span>Maintenance mode</span>
            </label>
            <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={settings.allowPublicRegistration}
                onChange={(e) =>
                  onUpdateSettings(
                    { allowPublicRegistration: e.target.checked },
                    `Public registration ${e.target.checked ? 'enabled' : 'disabled'}`
                  )
                }
                className="h-4 w-4 accent-[#8B5CF6]"
              />
              <span>Allow public registration</span>
            </label>
          </div>

          <button
            type="button"
            onClick={handleTestOllama}
            className="min-h-[44px] rounded-lg border border-slate-300 px-5 text-sm font-medium text-slate-800 transition-colors hover:border-[#00E5FF] dark:border-[#00E5FF]/35 dark:text-[#F1F5F9]"
          >
            Test Ollama Connection
          </button>
        </section>
      )}

      {tab === 'logs' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-[#8B5CF6]/20 dark:text-slate-400">
                <th className="px-4 py-3 font-medium">Time (UTC)</th>
                <th className="px-4 py-3 font-medium">Admin</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#8B5CF6]/15">
              {logs.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">{row.timeUtc}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{row.admin}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#7C3AED] dark:text-[#00E5FF]">{row.action}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
