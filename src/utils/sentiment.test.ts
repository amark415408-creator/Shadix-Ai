import test from 'node:test';
import assert from 'node:assert/strict';
import { detectEmotionFromText, EMOTION_STATES, getEmotionMeta } from './sentiment';

test('exposes all seven required emotion response states', () => {
  const ids = EMOTION_STATES.map((s) => s.id);
  assert.deepEqual(ids, ['neutral', 'happy', 'calm', 'curious', 'encouraging', 'concerned', 'professional']);
});

test('detects curious and concerned tones including Hindi keywords', () => {
  const curious = detectEmotionFromText('How do I configure Ollama?');
  assert.equal(curious.state, 'curious');
  assert.ok(curious.confidence >= 0.65);

  const concerned = detectEmotionFromText('There is a database समस्या and error');
  assert.equal(concerned.state, 'concerned');
  assert.match(concerned.disclaimer, /not a medical assessment/i);
});

test('falls back to neutral for empty or unrecognized input', () => {
  assert.equal(detectEmotionFromText('').state, 'neutral');
  assert.equal(detectEmotionFromText('blue chair window').state, 'neutral');
  assert.equal(getEmotionMeta('professional').label, 'Professional');
});
