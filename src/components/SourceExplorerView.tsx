import { useMemo, useState } from 'react';
import { Copy, Download, Search } from 'lucide-react';
import { shadixFiles } from 'virtual:shadix-source';

const REST_ENDPOINTS = [
  { path: 'api/chat.php', methods: 'GET, POST', desc: 'Send chat prompt, regenerate response, load messages, check provider status.' },
  { path: 'api/memory.php', methods: 'GET, POST, PUT, DELETE', desc: 'Search, add, update, and delete user-isolated persistent memories.' },
  { path: 'api/emotions.php', methods: 'GET, POST, DELETE', desc: 'Read/update 7 emotion states, run sentiment check, reset defaults.' },
  { path: 'api/history.php', methods: 'GET, POST, PUT, DELETE', desc: 'Paginated conversations, rename, delete, export JSON or Markdown.' },
  { path: 'api/voice.php', methods: 'GET, POST', desc: 'Persist language (en-US/en-IN/hi-IN), voice name, speed, pitch, mute.' },
  { path: 'api/settings.php', methods: 'GET, POST', desc: 'Persist dark/light theme, history saving, memory toggle, reduced motion.' },
];

const SCHEMA_TABLES = [
  { name: 'soul_users', x: 30, y: 20, fk: 'Root entity (role, status, auth)' },
  { name: 'soul_conversations', x: 260, y: 20, fk: 'FK user_id → soul_users.id' },
  { name: 'soul_messages', x: 490, y: 20, fk: 'FK conversation_id, user_id' },
  { name: 'soul_memories', x: 260, y: 100, fk: 'FK user_id → soul_users.id' },
  { name: 'soul_emotion_settings', x: 490, y: 100, fk: '1:1 FK user_id' },
  { name: 'soul_emotion_events', x: 490, y: 180, fk: 'FK user_id, conversation_id' },
  { name: 'soul_voice_settings', x: 260, y: 180, fk: '1:1 FK user_id' },
  { name: 'soul_user_settings', x: 30, y: 100, fk: '1:1 FK user_id' },
  { name: 'soul_password_resets', x: 30, y: 180, fk: 'FK user_id (SHA-256 token)' },
  { name: 'soul_notifications', x: 30, y: 260, fk: 'FK user_id' },
  { name: 'soul_admin_logs', x: 260, y: 260, fk: 'FK admin_user_id (nullable)' },
  { name: 'soul_app_settings', x: 490, y: 260, fk: 'FK updated_by (nullable)' },
  { name: 'soul_login_attempts', x: 260, y: 340, fk: 'Standalone rate-limit log' },
];

export default function SourceExplorerView() {
  const [tab, setTab] = useState<'files' | 'diagram' | 'api' | 'setup'>('files');
  const [query, setQuery] = useState('');
  const [selectedPath, setSelectedPath] = useState(
    shadixFiles.find((f) => f.path.endsWith('shadix_soul.sql'))?.path ?? shadixFiles[0]?.path ?? ''
  );
  const [copied, setCopied] = useState(false);

  const filteredFiles = useMemo(
    () => shadixFiles.filter((f) => f.path.toLowerCase().includes(query.trim().toLowerCase())),
    [query]
  );

  const activeFile = shadixFiles.find((f) => f.path === selectedPath) ?? filteredFiles[0] ?? null;

  const copyFile = () => {
    if (!activeFile) return;
    navigator.clipboard?.writeText(activeFile.content).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const downloadFile = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = activeFile.path.split('/').pop() || 'file.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">
            PHP 8+ &amp; MySQL Source Package
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {shadixFiles.length} complete files ready for Apache / XAMPP &middot; No skipped code or pseudocode
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]" role="tablist">
          {([
            ['files', 'Source Files'],
            ['diagram', 'ER Diagram'],
            ['api', 'REST API'],
            ['setup', 'XAMPP Guide'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                tab === id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#8B5CF6] dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'files' && (
        <div className="grid gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside className="flex max-h-[68vh] flex-col rounded-2xl border border-slate-200 bg-white p-3 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter file path..."
                aria-label="Filter PHP source files"
                className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2 text-xs text-slate-900 dark:border-[#8B5CF6]/20 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
            </div>
            <p className="mb-1.5 px-2 text-[11px] text-slate-500 dark:text-slate-400">
              {filteredFiles.length} of {shadixFiles.length} files
            </p>
            <div className="flex-1 overflow-y-auto space-y-0.5">
              {filteredFiles.map((file) => {
                const isActive = activeFile?.path === file.path;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedPath(file.path)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left font-mono text-[11px] transition-colors ${
                      isActive
                        ? 'bg-[#8B5CF6]/20 text-slate-900 dark:text-[#00E5FF]'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#8B5CF6]/10'
                    }`}
                  >
                    <span className="truncate">{file.path.replace('shadix-soul/', '')}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="flex max-h-[68vh] min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-[#8B5CF6]/20 dark:bg-[#05070D]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-[#8B5CF6]/20">
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-medium text-slate-900 dark:text-[#F1F5F9]">
                  {activeFile?.path}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {activeFile ? `${(activeFile.bytes / 1024).toFixed(1)} KB` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyFile}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs text-slate-700 dark:border-[#8B5CF6]/30 dark:text-slate-200"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={downloadFile}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs text-slate-700 dark:border-[#00E5FF]/35 dark:text-[#F1F5F9]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Save File
                </button>
              </div>
            </div>
            <pre className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
              <code>{activeFile?.content}</code>
            </pre>
          </section>
        </div>
      )}

      {tab === 'diagram' && (
        <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <h2 className="mb-3 font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">
            Database Relationship Diagram — shadix_soul (13 InnoDB Tables)
          </h2>
          <svg viewBox="0 0 720 420" className="h-auto w-full min-w-[640px]" role="img" aria-label="13-table database ER diagram">
            <line x1="210" y1="50" x2="260" y2="50" stroke="#8B5CF6" strokeWidth="1.5" />
            <line x1="440" y1="50" x2="490" y2="50" stroke="#00E5FF" strokeWidth="1.5" />
            <line x1="210" y1="55" x2="260" y2="128" stroke="#8B5CF6" strokeWidth="1.2" opacity="0.7" />
            <line x1="120" y1="78" x2="120" y2="100" stroke="#8B5CF6" strokeWidth="1.2" />
            <line x1="120" y1="158" x2="120" y2="180" stroke="#8B5CF6" strokeWidth="1.2" />
            <line x1="120" y1="238" x2="120" y2="260" stroke="#8B5CF6" strokeWidth="1.2" />
            <line x1="440" y1="55" x2="490" y2="205" stroke="#00E5FF" strokeWidth="1.2" opacity="0.65" />
            <line x1="210" y1="60" x2="490" y2="128" stroke="#8B5CF6" strokeWidth="1.1" strokeDasharray="4 3" opacity="0.55" />
            <line x1="210" y1="65" x2="260" y2="208" stroke="#8B5CF6" strokeWidth="1.1" strokeDasharray="4 3" opacity="0.55" />
            <line x1="210" y1="70" x2="260" y2="288" stroke="#00E5FF" strokeWidth="1.1" strokeDasharray="4 3" opacity="0.55" />
            {SCHEMA_TABLES.map((t) => (
              <g key={t.name} transform={`translate(${t.x}, ${t.y})`}>
                <rect width="190" height="58" rx="10" fill="#080B14" stroke="#8B5CF6" strokeOpacity="0.65" />
                <text x="12" y="24" fill="#00E5FF" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                  {t.name}
                </text>
                <text x="12" y="42" fill="#94A3B8" fontSize="9.5" fontFamily="DM Sans, sans-serif">
                  {t.fk}
                </text>
              </g>
            ))}
          </svg>
        </section>
      )}

      {tab === 'api' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-[#8B5CF6]/20 dark:text-slate-400">
                <th className="px-4 py-3 font-medium">Endpoint</th>
                <th className="px-4 py-3 font-medium">Methods</th>
                <th className="px-4 py-3 font-medium">Behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#8B5CF6]/15">
              {REST_ENDPOINTS.map((ep) => (
                <tr key={ep.path}>
                  <td className="px-4 py-3 font-mono text-xs text-[#7C3AED] dark:text-[#00E5FF]">{ep.path}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-200">{ep.methods}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{ep.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'setup' && (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70 dark:text-slate-300">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">XAMPP, MySQL &amp; Ollama Setup</h2>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Copy the <code>shadix-soul/</code> folder into <code>htdocs/shadix-soul</code> and start Apache &amp; MySQL in XAMPP.</li>
            <li>Enable <code>pdo_mysql</code>, <code>curl</code>, <code>mbstring</code>, and <code>openssl</code> extensions in <code>php.ini</code>.</li>
            <li>Import <code>shadix-soul/database/shadix_soul.sql</code> in phpMyAdmin to create all 13 <code>soul_*</code> tables.</li>
            <li>Open <code>http://localhost/shadix-soul/register.php</code> — the first account registered automatically receives the <code>admin</code> role.</li>
            <li>Optional: Run <code>ollama pull llama3.2</code> and <code>ollama serve</code>, then click <strong>Test Ollama Connection</strong> in <code>admin/settings.php</code>.</li>
            <li>Production hosting: enforce HTTPS (required for Web Speech API microphone access), set <code>APP_ENV=production</code>, and store <code>OPENAI_COMPAT_API_KEY</code> only in server environment variables.</li>
          </ol>
        </section>
      )}
    </div>
  );
}
