import { useState } from 'react';
import type { EmotionStateId } from '../utils/sentiment';
import { getEmotionMeta } from '../utils/sentiment';

export type AvatarActivity = 'idle' | 'listening' | 'thinking' | 'speaking';

interface HolographicAvatarProps {
  emotionState: EmotionStateId;
  activity?: AvatarActivity;
  size?: 'sm' | 'md' | 'lg';
  glowSync?: boolean;
  reducedMotion?: boolean;
}

const AVATAR_SRC = '/src/assets/images/shadix_avatar_core_1798573609096.jpg';

const SIZE_MAP = {
  sm: 'h-24 w-24',
  md: 'h-40 w-40',
  lg: 'h-56 w-56 sm:h-64 sm:w-64',
};

export default function HolographicAvatar({
  emotionState,
  activity = 'idle',
  size = 'md',
  glowSync = true,
  reducedMotion = false,
}: HolographicAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = getEmotionMeta(emotionState);
  const accent = glowSync ? meta.color : '#00E5FF';

  const outerAnim = reducedMotion
    ? ''
    : activity === 'thinking'
      ? 'avatar-orbit-fast'
      : 'avatar-orbit-outer';

  const coreAnim = reducedMotion
    ? ''
    : activity === 'speaking'
      ? 'avatar-breathe-fast'
      : activity === 'listening'
        ? 'avatar-breathe'
        : '';

  return (
    <div
      className={`relative mx-auto flex shrink-0 items-center justify-center ${SIZE_MAP[size]}`}
      aria-label={`SHADIX SOUL avatar (${meta.label}, ${activity})`}
      data-testid="holographic-avatar"
      data-emotion={emotionState}
      data-activity={activity}
    >
      {/* Subtle outer halo */}
      <div
        className="pointer-events-none absolute -inset-3 rounded-full opacity-25 blur-2xl transition-colors duration-300"
        style={{ backgroundColor: accent }}
      />

      {/* Outer orbital ring */}
      <div
        className={`pointer-events-none absolute inset-0 rounded-full border border-dashed transition-colors duration-300 ${outerAnim}`}
        style={{ borderColor: accent, opacity: 0.55 }}
      />

      {/* Inner orbital ring */}
      <div
        className={`pointer-events-none absolute inset-2.5 rounded-full border transition-colors duration-300 ${reducedMotion ? '' : 'avatar-orbit-inner'}`}
        style={{ borderColor: '#8B5CF6', opacity: 0.4 }}
      />

      {/* Core image / graceful fallback */}
      <div
        className={`relative h-[78%] w-[78%] overflow-hidden rounded-full border bg-[#080B14] transition-all duration-300 ${coreAnim}`}
        style={{
          borderColor: accent,
          boxShadow: `0 0 32px ${accent}40`,
        }}
      >
        {!imgFailed ? (
          <img
            src={AVATAR_SRC}
            alt="SHADIX SOUL crystalline holographic core"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#17142B] via-[#080B14] to-[#080B14]">
            <span className="font-display text-3xl font-bold text-[#F1F5F9]">S</span>
          </div>
        )}
      </div>
    </div>
  );
}
