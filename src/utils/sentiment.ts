export type EmotionStateId =
  | 'neutral'
  | 'happy'
  | 'calm'
  | 'curious'
  | 'encouraging'
  | 'concerned'
  | 'professional';

export type ResponseTone = 'balanced' | 'warm' | 'concise' | 'analytical' | 'playful';

export interface EmotionStateMeta {
  id: EmotionStateId;
  label: string;
  color: string;
  description: string;
}

export const EMOTION_STATES: EmotionStateMeta[] = [
  { id: 'neutral', label: 'Neutral', color: '#94A3B8', description: 'Grounded, clear, and objective conversational tone.' },
  { id: 'happy', label: 'Happy', color: '#00E5FF', description: 'Upbeat, friendly, and appreciative phrasing.' },
  { id: 'calm', label: 'Calm', color: '#60A5FA', description: 'Steady, reassuring, and uncluttered pacing.' },
  { id: 'curious', label: 'Curious', color: '#8B5CF6', description: 'Inquisitive framing with helpful follow-up questions.' },
  { id: 'encouraging', label: 'Encouraging', color: '#34D399', description: 'Supportive, constructive, and practical guidance.' },
  { id: 'concerned', label: 'Concerned', color: '#FBBF24', description: 'Careful, empathetic tone without medical diagnosis.' },
  { id: 'professional', label: 'Professional', color: '#CBD5E1', description: 'Formal, structured technical and business prose.' },
];

const RULES: Record<Exclude<EmotionStateId, 'neutral'>, string[]> = {
  happy: ['thank', 'awesome', 'great', 'love', 'excited', 'happy', 'worked', 'धन्यवाद', 'बढ़िया', 'खुश', 'shukriya', 'mast'],
  curious: ['why', 'how', 'what if', 'curious', 'wonder', 'explain', 'compare', 'कैसे', 'क्यों', 'kaise', 'kyu'],
  encouraging: ['trying', 'goal', 'learn', 'practice', 'build', 'start', 'step', 'सीखना', 'कोशिश'],
  concerned: ['error', 'stuck', 'failed', 'broken', 'worried', 'problem', 'issue', 'bug', 'समस्या', 'गलती', 'मदद'],
  calm: ['relax', 'calm', 'slow', 'breathe', 'peace', 'simple', 'शांत', 'आराम'],
  professional: ['architecture', 'deploy', 'audit', 'schema', 'spec', 'report', 'production', 'enterprise'],
};

export interface SentimentResult {
  state: EmotionStateId;
  confidence: number;
  disclaimer: string;
}

/**
 * Pure keyword sentiment helper for conversational tone adaptation only.
 * Never infers medical diagnoses or claims real AI feelings/consciousness.
 */
export function detectEmotionFromText(input: string): SentimentResult {
  const lower = input.toLowerCase().trim();
  const disclaimer = 'Simulated conversational tone hint only — not a medical assessment or real AI feeling.';
  if (!lower) {
    return { state: 'neutral', confidence: 0.4, disclaimer };
  }

  let bestState: EmotionStateId = 'neutral';
  let bestHits = 0;

  (Object.keys(RULES) as Array<Exclude<EmotionStateId, 'neutral'>>).forEach((state) => {
    let hits = 0;
    for (const kw of RULES[state]) {
      if (lower.includes(kw)) hits += 1;
    }
    if (hits > bestHits) {
      bestHits = hits;
      bestState = state;
    }
  });

  if (bestHits === 0) {
    return { state: 'neutral', confidence: 0.45, disclaimer };
  }

  const confidence = Math.min(0.95, 0.55 + bestHits * 0.12);
  return { state: bestState, confidence: Number(confidence.toFixed(2)), disclaimer };
}

export function getEmotionMeta(id: EmotionStateId): EmotionStateMeta {
  return EMOTION_STATES.find((s) => s.id === id) ?? EMOTION_STATES[0];
}
