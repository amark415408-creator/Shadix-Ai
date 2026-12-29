import { useState, type FormEvent } from 'react';
import HolographicAvatar from './HolographicAvatar';
import {
  detectEmotionFromText,
  EMOTION_STATES,
  getEmotionMeta,
  type EmotionStateId,
  type ResponseTone,
  type SentimentResult,
} from '../utils/sentiment';
import type { EmotionSettings } from '../types/app';

interface EmotionsViewProps {
  emotion: EmotionSettings;
  reducedMotion: boolean;
  onUpdateEmotion: (patch: Partial<EmotionSettings>) => void;
  onResetEmotion: () => void;
}

const TONES: ResponseTone[] = ['balanced', 'warm', 'concise', 'analytical', 'playful'];

export default function EmotionsView({ emotion, reducedMotion, onUpdateEmotion, onResetEmotion }: EmotionsViewProps) {
  const [sampleText, setSampleText] = useState('');
  const [analysis, setAnalysis] = useState<SentimentResult | null>(null);
  const activeMeta = getEmotionMeta(emotion.activeState);

  const handleAnalyze = (e: FormEvent) => {
    e.preventDefault();
    if (!sampleText.trim()) return;
    setAnalysis(detectEmotionFromText(sampleText));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">
            Emotional Response States
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Configurable conversational tone simulation — not real feelings, consciousness, or medical assessment.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetEmotion}
          className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors hover:border-[#8B5CF6] dark:border-[#8B5CF6]/30 dark:text-slate-200"
        >
          Reset Defaults
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <HolographicAvatar
            emotionState={emotion.activeState}
            glowSync={emotion.avatarGlowSync}
            reducedMotion={reducedMotion}
            size="lg"
          />
          <div>
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">
              {activeMeta.label}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{activeMeta.description}</p>
          </div>

          <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Emotion response state">
            {EMOTION_STATES.map((st) => {
              const selected = emotion.activeState === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onUpdateEmotion({ activeState: st.id as EmotionStateId })}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    selected
                      ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-slate-900 dark:text-[#F1F5F9]'
                      : 'border-slate-200 text-slate-600 hover:border-[#8B5CF6]/60 dark:border-[#8B5CF6]/25 dark:text-slate-300'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">
            Tone Personalization
          </h2>

          <label className="block space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <span>Response Tone</span>
            <select
              value={emotion.responseTone}
              onChange={(e) => onUpdateEmotion({ responseTone: e.target.value as ResponseTone })}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <span>Tone Intensity ({emotion.intensity}%)</span>
            <input
              type="range"
              min={0}
              max={100}
              value={emotion.intensity}
              onChange={(e) => onUpdateEmotion({ intensity: Number(e.target.value) })}
              className="w-full accent-[#8B5CF6]"
            />
          </label>

          <div className="space-y-2.5">
            <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={emotion.autoSentimentDetect}
                onChange={(e) => onUpdateEmotion({ autoSentimentDetect: e.target.checked })}
                className="h-4 w-4 accent-[#8B5CF6]"
              />
              <span>Enable optional keyword sentiment detection</span>
            </label>
            <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={emotion.showEmotionIndicator}
                onChange={(e) => onUpdateEmotion({ showEmotionIndicator: e.target.checked })}
                className="h-4 w-4 accent-[#8B5CF6]"
              />
              <span>Show emotion indicator in chat header</span>
            </label>
            <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={emotion.avatarGlowSync}
                onChange={(e) => onUpdateEmotion({ avatarGlowSync: e.target.checked })}
                className="h-4 w-4 accent-[#8B5CF6]"
              />
              <span>Sync avatar glow with active state</span>
            </label>
          </div>

          <hr className="border-slate-200 dark:border-[#8B5CF6]/20" />

          <div className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F1F5F9]">
              Test Sentiment Detection
            </h3>
            <form onSubmit={handleAnalyze} className="flex gap-2">
              <label htmlFor="sentiment-input" className="sr-only">
                Sample text
              </label>
              <input
                id="sentiment-input"
                type="text"
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                placeholder="e.g. How do I fix this PHP error?"
                className="min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-800 dark:border-[#00E5FF]/35 dark:text-[#F1F5F9]"
              >
                Analyze
              </button>
            </form>
            {analysis && (
              <p className="text-xs text-slate-600 dark:text-slate-300" role="status">
                Suggested state: <strong>{getEmotionMeta(analysis.state).label}</strong> (confidence {Math.round(analysis.confidence * 100)}%). {analysis.disclaimer}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
