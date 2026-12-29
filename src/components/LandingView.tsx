import { useState } from 'react';
import { ArrowRight, Code2, Cpu, Database, Lock, Mic, Sparkles } from 'lucide-react';
import HolographicAvatar from './HolographicAvatar';
import type { EmotionStateId } from '../utils/sentiment';

interface LandingViewProps {
  onEnterApp: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenSource: () => void;
  emotionState: EmotionStateId;
  phpFileCount: number;
}

const HERO_BACKDROP = '/src/assets/images/shadix_hero_backdrop_1798573607097.jpg';

const CAPABILITIES = [
  {
    icon: Database,
    title: 'Dual Memory Architecture',
    copy: 'Persistent user facts and preferences stored separately from paginated conversation history with strict user isolation.',
  },
  {
    icon: Sparkles,
    title: 'Seven Response States',
    copy: 'Transparent conversational tones — Neutral, Happy, Calm, Curious, Encouraging, Concerned, and Professional — synced to the avatar glow.',
  },
  {
    icon: Mic,
    title: 'Hindi & English Voice',
    copy: 'Explicit-permission microphone capture, live frequency waveform, Web Speech API recognition, SpeechSynthesis playback, and text fallback.',
  },
  {
    icon: Code2,
    title: 'Sandboxed Code Workbench',
    copy: 'Supports HTML, CSS, JS, PHP, MySQL, Python, Java, XML, C, and C++ with isolated iframe HTML previews and file download.',
  },
  {
    icon: Cpu,
    title: 'Optional Ollama Engine',
    copy: 'Server-side PHP cURL integration with configurable timeout and honest offline messaging — never fabricated responses.',
  },
  {
    icon: Lock,
    title: 'Hardened PHP 8+ Security',
    copy: 'PDO prepared statements, CSRF tokens, password hashing, login rate limiting, expiring reset tokens, and role-based admin controls.',
  },
];

export default function LandingView({
  onEnterApp,
  onOpenAuth,
  onOpenSource,
  emotionState,
  phpFileCount,
}: LandingViewProps) {
  const [bgFailed, setBgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900 dark:bg-[#080B14] dark:text-[#F1F5F9]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-[#8B5CF6]/20 dark:bg-[#080B14]/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-wide text-slate-900 whitespace-nowrap shrink-0 dark:text-[#F1F5F9]"
          >
            SHADIX SOUL
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300" aria-label="Primary">
            <a href="#capabilities" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#7C3AED] dark:hover:text-[#00E5FF]">
              Capabilities
            </a>
            <a href="#architecture" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#7C3AED] dark:hover:text-[#00E5FF]">
              Architecture
            </a>
            <button
              type="button"
              onClick={onOpenSource}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#7C3AED] dark:hover:text-[#00E5FF]"
            >
              PHP Source
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#7C3AED] dark:hover:text-[#00E5FF]"
            >
              Sign In
            </button>
          </nav>

          <button
            type="button"
            onClick={onEnterApp}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#7C3AED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00E5FF]"
          >
            Open Workspace
          </button>
        </div>
      </header>

      {/* Hero with generated obsidian monolith horizon */}
      <section id="top" className="relative overflow-hidden border-b border-slate-200 dark:border-[#8B5CF6]/20">
        {!bgFailed && (
          <img
            src={HERO_BACKDROP}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 dark:opacity-55"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#F5F7FB] via-[#F5F7FB]/80 to-transparent dark:from-[#080B14] dark:via-[#080B14]/70 dark:to-[#080B14]/40" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
          <div className="space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#7C3AED] dark:text-[#00E5FF]">
              PHP 8+ &middot; MySQL PDO &middot; Bilingual Voice &middot; Optional Ollama
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-[#F1F5F9]">
              Intelligence Beyond Imagination
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              A futuristic, mobile-first AI assistant workspace combining persistent memory, configurable emotion states,
              Hindi and English voice controls, a sandboxed code studio, and a hardened admin console.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onEnterApp}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#8B5CF6] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#7C3AED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00E5FF]"
              >
                Launch Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenSource}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-300 bg-white/70 px-5 py-2.5 text-sm font-medium text-slate-800 whitespace-nowrap transition-colors hover:border-[#8B5CF6] dark:border-[#00E5FF]/35 dark:bg-[#17142B]/70 dark:text-[#F1F5F9] dark:hover:border-[#00E5FF]"
              >
                Browse {phpFileCount} PHP / SQL Files
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <HolographicAvatar emotionState={emotionState} size="lg" />
            <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
              Configurable holographic core &middot; Syncs to active response tone
            </p>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section id="capabilities" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">
            Modular systems built for real hosting
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
            Explore every workflow live in this preview, then copy the complete PHP 8+ and MySQL PDO files directly to XAMPP or production Apache hosting.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map(({ icon: Icon, title, copy }) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#8B5CF6]/50 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/65 dark:hover:border-[#00E5FF]/40"
            >
              <Icon className="mb-4 h-5 w-5 text-[#7C3AED] dark:text-[#00E5FF]" aria-hidden="true" />
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Stack Summary */}
      <section id="architecture" className="border-t border-slate-200 bg-white/60 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/35">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {[
            { label: 'Backend Package', value: 'PHP 8+ Modular' },
            { label: 'Database Schema', value: '13 MySQL Tables' },
            { label: 'Frontend Assets', value: 'HTML5, CSS3, JS' },
            { label: 'Local AI Engine', value: 'Ollama Optional' },
          ].map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-[#8B5CF6]/20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-slate-500 sm:px-8 dark:text-slate-400">
          <span>SHADIX SOUL &middot; Intelligence Beyond Imagination</span>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => onOpenAuth('register')} className="hover:text-[#7C3AED] dark:hover:text-[#00E5FF]">
              Create Account
            </button>
            <button type="button" onClick={onOpenSource} className="hover:text-[#7C3AED] dark:hover:text-[#00E5FF]">
              Deployment Guide
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
