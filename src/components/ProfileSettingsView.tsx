import { useState, type FormEvent } from 'react';
import type { UserPreferences } from '../types/app';

interface ProfileSettingsViewProps {
  mode: 'profile' | 'settings';
  user: UserPreferences;
  onUpdateUser: (patch: Partial<UserPreferences>) => void;
}

export default function ProfileSettingsView({ mode, user, onUpdateUser }: ProfileSettingsViewProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [preferredLanguage, setPreferredLanguage] = useState(user.preferredLanguage);
  const [savedNotice, setSavedNotice] = useState('');

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    onUpdateUser({ displayName: displayName.trim(), preferredLanguage });
    setSavedNotice('Profile saved.');
    window.setTimeout(() => setSavedNotice(''), 2000);
  };

  if (mode === 'profile') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">User Profile</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            @{user.username} &middot; Role: {user.role}
          </p>
        </div>

        <section className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          {savedNotice && (
            <p className="mb-4 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-2 text-xs text-slate-900 dark:text-[#F1F5F9]" role="status">
              {savedNotice}
            </p>
          )}
          <form onSubmit={handleProfileSave} className="space-y-4">
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Display Name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
            </label>
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Email Address</span>
              <input
                type="email"
                value={user.email}
                disabled
                className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-slate-100 px-3 text-sm text-slate-500 dark:border-[#8B5CF6]/15 dark:bg-[#080B14]/60 dark:text-slate-400"
              />
            </label>
            <label className="block space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>Preferred Language</span>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'hi')}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
              </select>
            </label>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-[#8B5CF6] px-6 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED]"
            >
              Save Profile
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">Workspace Settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Control theme, conversation saving, persistent memory retrieval, and accessibility preferences.
        </p>
      </div>

      <section className="max-w-xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
        <label className="block space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
          <span>Color Theme</span>
          <select
            value={user.theme}
            onChange={(e) => onUpdateUser({ theme: e.target.value as 'dark' | 'light' })}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
          >
            <option value="dark">Dark (Deep Obsidian)</option>
            <option value="light">Light</option>
          </select>
        </label>

        <label className="block space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
          <span>Default Code Language</span>
          <select
            value={user.defaultCodeLanguage}
            onChange={(e) => onUpdateUser({ defaultCodeLanguage: e.target.value })}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
          >
            {['html', 'css', 'javascript', 'php', 'mysql', 'python', 'java', 'xml', 'c', 'cpp'].map((lang) => (
              <option key={lang} value={lang}>
                {lang.toUpperCase()}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-3 pt-1">
          <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={user.saveConversations}
              onChange={(e) => onUpdateUser({ saveConversations: e.target.checked })}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <span>Save conversation history</span>
          </label>
          <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={user.memoryEnabled}
              onChange={(e) => onUpdateUser({ memoryEnabled: e.target.checked })}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <span>Enable persistent memory retrieval</span>
          </label>
          <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={user.reducedMotion}
              onChange={(e) => onUpdateUser({ reducedMotion: e.target.checked })}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <span>Reduce animations across workspace</span>
          </label>
        </div>
      </section>
    </div>
  );
}
