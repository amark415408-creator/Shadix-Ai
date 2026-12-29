import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Mic, Square, Volume2, VolumeX } from 'lucide-react';
import HolographicAvatar, { type AvatarActivity } from './HolographicAvatar';
import type { EmotionStateId } from '../utils/sentiment';
import type { VoiceSettings } from '../types/app';

interface VoiceViewProps {
  voice: VoiceSettings;
  emotionState: EmotionStateId;
  reducedMotion: boolean;
  onUpdateVoice: (patch: Partial<VoiceSettings>) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function VoiceView({ voice, emotionState, reducedMotion, onUpdateVoice }: VoiceViewProps) {
  const [activity, setActivity] = useState<AvatarActivity>('idle');
  const [statusText, setStatusText] = useState('Idle — ready when you grant microphone access');
  const [transcript, setTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speechSupported, setSpeechSupported] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    setSpeechSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));

    const loadVoices = () => {
      if ('speechSynthesis' in window) {
        setAvailableVoices(window.speechSynthesis.getVoices());
      }
    };
    loadVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopWaveform = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const startWaveform = (stream: MediaStream) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;

    const audioCtx = new AC();
    audioCtxRef.current = audioCtx;
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(data);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barW = canvas.width / data.length;
      for (let i = 0; i < data.length; i += 1) {
        const h = (data[i] / 255) * (canvas.height - 12);
        ctx.fillStyle = i % 2 === 0 ? '#00E5FF' : '#8B5CF6';
        ctx.fillRect(i * barW + 2, (canvas.height - h) / 2, Math.max(2, barW - 4), Math.max(4, h));
      }
    };
    draw();
  };

  const stopAll = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    stopWaveform();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setActivity('idle');
    setStatusText('Stopped');
  };

  const speakPreview = (phrase: string) => {
    if (voice.muted || !('speechSynthesis' in window)) {
      setStatusText(voice.muted ? 'Output muted.' : 'SpeechSynthesis is not available in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(phrase);
    utter.lang = voice.language;
    utter.rate = voice.speechRate;
    utter.pitch = voice.speechPitch;
    const match = availableVoices.find((v) => v.name === voice.voiceName);
    if (match) utter.voice = match;
    utter.onstart = () => {
      setActivity('speaking');
      setStatusText('Speaking...');
    };
    utter.onend = () => {
      setActivity('idle');
      setStatusText('Idle — ready when you grant microphone access');
    };
    window.speechSynthesis.speak(utter);
  };

  const startListening = async () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) {
      setStatusText('Web Speech Recognition is unavailable in this browser. Use text input below.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      startWaveform(stream);

      const rec = new Rec();
      recognitionRef.current = rec;
      rec.lang = voice.language;
      rec.interimResults = false;
      rec.onstart = () => {
        setActivity('listening');
        setStatusText(`Listening (${voice.language})...`);
      };
      rec.onresult = (event) => {
        const text = event.results[0]?.[0]?.transcript || '';
        setTranscript(text);
        stopWaveform();
        setActivity('idle');
        setStatusText(`Captured: "${text}"`);
        if (voice.autoSpeakReplies && text) {
          speakPreview(text);
        }
      };
      rec.onerror = () => {
        stopWaveform();
        setActivity('idle');
        setStatusText('Microphone ended or permission denied. Text input remains available.');
      };
      rec.start();
    } catch {
      stopWaveform();
      setActivity('idle');
      setStatusText('Microphone permission denied or unavailable. Use text input below.');
    }
  };

  const handleTextSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = textInput.trim();
    if (!cleaned) return;
    setTranscript(cleaned);
    setTextInput('');
    setStatusText(`Ready to speak or send: "${cleaned}"`);
    if (voice.autoSpeakReplies) {
      speakPreview(cleaned);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-[#F1F5F9]">Voice Assistant</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Explicit microphone permission only &middot; Hindi &amp; English &middot; HTTPS required in production
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <HolographicAvatar emotionState={emotionState} activity={activity} size="md" reducedMotion={reducedMotion} />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200" aria-live="polite">
            {statusText}
          </p>

          <canvas
            ref={canvasRef}
            width={420}
            height={72}
            className="h-[72px] w-full max-w-md rounded-xl border border-slate-200 bg-slate-100 dark:border-[#8B5CF6]/20 dark:bg-[#080B14]"
            aria-label="Live audio waveform"
          />

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={startListening}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED]"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              Start Listening
            </button>
            <button
              type="button"
              onClick={stopAll}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 dark:border-[#00E5FF]/35 dark:text-[#F1F5F9]"
            >
              <Square className="h-4 w-4" aria-hidden="true" />
              Stop
            </button>
            <button
              type="button"
              onClick={() => {
                if (!voice.muted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
                onUpdateVoice({ muted: !voice.muted });
              }}
              aria-pressed={voice.muted}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-600 dark:border-[#8B5CF6]/25 dark:text-slate-300"
            >
              {voice.muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
              {voice.muted ? 'Muted' : 'Mute'}
            </button>
          </div>

          <form onSubmit={handleTextSubmit} className="flex w-full gap-2">
            <label htmlFor="voice-fallback-input" className="sr-only">
              Voice text fallback
            </label>
            <input
              id="voice-fallback-input"
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Text input always available (Hindi / English)..."
              className="min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-800 dark:border-[#00E5FF]/35 dark:text-[#F1F5F9]"
            >
              Use Text
            </button>
          </form>

          {transcript && (
            <div className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs text-slate-700 dark:border-[#8B5CF6]/20 dark:bg-[#080B14] dark:text-slate-300">
              <strong className="block text-slate-900 dark:text-[#F1F5F9]">Last transcript</strong>
              <span>{transcript}</span>
            </div>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/20 dark:bg-[#17142B]/70">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F1F5F9]">Voice Settings</h2>

          {!speechSupported && (
            <p className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
              Speech recognition is not supported by this browser engine. SpeechSynthesis playback and text input remain active.
            </p>
          )}

          <label className="block space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <span>Language</span>
            <select
              value={voice.language}
              onChange={(e) => onUpdateVoice({ language: e.target.value as VoiceSettings['language'] })}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
            >
              <option value="en-US">English (US)</option>
              <option value="en-IN">English (India)</option>
              <option value="hi-IN">Hindi (India)</option>
            </select>
          </label>

          <label className="block space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <span>Speech Synthesis Voice</span>
            <select
              value={voice.voiceName}
              onChange={(e) => onUpdateVoice({ voiceName: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
            >
              <option value="">Browser Default</option>
              {availableVoices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <span>Speed ({voice.speechRate.toFixed(1)}x)</span>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={voice.speechRate}
              onChange={(e) => onUpdateVoice({ speechRate: Number(e.target.value) })}
              className="w-full accent-[#8B5CF6]"
            />
          </label>

          <label className="block space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <span>Pitch ({voice.speechPitch.toFixed(1)})</span>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={voice.speechPitch}
              onChange={(e) => onUpdateVoice({ speechPitch: Number(e.target.value) })}
              className="w-full accent-[#00E5FF]"
            />
          </label>

          <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={voice.autoSpeakReplies}
              onChange={(e) => onUpdateVoice({ autoSpeakReplies: e.target.checked })}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <span>Auto-speak captured text</span>
          </label>

          <button
            type="button"
            onClick={() =>
              speakPreview(
                voice.language === 'hi-IN'
                  ? 'नमस्ते, मैं शाडिक्स सोल हूँ। आपकी क्या सहायता कर सकता हूँ?'
                  : 'Hello, I am SHADIX SOUL. Intelligence beyond imagination.'
              )
            }
            className="min-h-[44px] w-full rounded-lg border border-slate-300 text-sm font-medium text-slate-800 transition-colors hover:border-[#8B5CF6] dark:border-[#00E5FF]/35 dark:text-[#F1F5F9]"
          >
            Test Voice Playback
          </button>
        </section>
      </div>
    </div>
  );
}
