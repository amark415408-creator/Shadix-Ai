import { useState } from 'react';
import { Copy, Download, Play } from 'lucide-react';
import { CODE_SNIPPETS } from '../data/seed';

const LANGUAGES = [
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'php', label: 'PHP' },
  { id: 'mysql', label: 'MySQL' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'xml', label: 'XML' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
];

export default function CodeView({ defaultLanguage }: { defaultLanguage: string }) {
  const initialLang = LANGUAGES.some((l) => l.id === defaultLanguage) ? defaultLanguage : 'html';
  const [language, setLanguage] = useState(initialLang);
  const [mode, setMode] = useState<'generate' | 'explain' | 'debug'>('generate');
  const [code, setCode] = useState(CODE_SNIPPETS[initialLang] ?? CODE_SNIPPETS.html);
  const [previewSrc, setPreviewSrc] = useState(CODE_SNIPPETS.html);
  const [copied, setCopied] = useState(false);

  const handleLanguageChange = (next: string) => {
    setLanguage(next);
    setCode(CODE_SNIPPETS[next] ?? '');
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `shadix-soul-${language}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">Code Assistant</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Ten supported languages &middot; Server-side code is never executed &middot; HTML previews run inside an isolated sandbox
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Language</span>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Assistant Mode</span>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as 'generate' | 'explain' | 'debug')}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              >
                <option value="generate">Generate</option>
                <option value="explain">Explain</option>
                <option value="debug">Debug</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Editor ({mode.toUpperCase()} &middot; {language.toUpperCase()})</span>
            <textarea
              rows={12}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-300 bg-[#05070D] p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-[#8B5CF6]/25"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 px-4 text-xs font-medium text-slate-800 dark:border-[#8B5CF6]/30 dark:text-[#F1F5F9]"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {copied ? 'Copied' : 'Copy Code'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 px-4 text-xs font-medium text-slate-800 dark:border-[#8B5CF6]/30 dark:text-[#F1F5F9]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .txt
            </button>
            {language === 'html' && (
              <button
                type="button"
                onClick={() => setPreviewSrc(code)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-4 text-xs font-medium text-white hover:bg-[#7C3AED]"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Run HTML Sandbox
              </button>
            )}
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">
              Isolated HTML Sandbox
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Rendered with <code>sandbox=&quot;allow-scripts&quot;</code> and <code>referrerPolicy=&quot;no-referrer&quot;</code> — no access to parent cookies or storage.
            </p>
          </div>
          <iframe
            title="Isolated HTML Sandbox Preview"
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
            srcDoc={previewSrc}
            className="min-h-[320px] w-full flex-1 rounded-xl border border-slate-200 bg-[#080B14] dark:border-[#8B5CF6]/25"
          />
        </section>
      </div>
    </div>
  );
}
