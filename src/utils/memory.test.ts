import test from 'node:test';
import assert from 'node:assert/strict';
import { containsSensitiveData, filterMemories, retrieveRelevantMemories, type MemoryItem } from './memory';

const SAMPLE: MemoryItem[] = [
  { id: '1', category: 'language', key: 'Preferred language', value: 'English and Hindi', importance: 5, active: true, source: 'explicit_user', updatedAt: '2026-12-28' },
  { id: '2', category: 'workflow', key: 'PHP stack', value: 'Apache XAMPP MySQL PDO', importance: 4, active: true, source: 'explicit_user', updatedAt: '2026-12-28' },
  { id: '3', category: 'note', key: 'Archived note', value: 'Old inactive PHP note', importance: 5, active: false, source: 'manual_edit', updatedAt: '2026-12-01' },
];

test('blocks sensitive credentials, API keys, and card numbers', () => {
  assert.equal(containsSensitiveData('password: supersecret'), true);
  assert.equal(containsSensitiveData('4532 1234 5678 9012'), true);
  assert.equal(containsSensitiveData('sk-1234567890abcdefghijklmnop'), true);
  assert.equal(containsSensitiveData('Preferred language: Hindi and English'), false);
});

test('filters memories by category and search query', () => {
  assert.equal(filterMemories(SAMPLE, 'mysql', 'all').length, 1);
  assert.equal(filterMemories(SAMPLE, '', 'language')[0].id, '1');
});

test('retrieves only active relevant memories ranked by match and importance', () => {
  const matched = retrieveRelevantMemories(SAMPLE, 'Explain XAMPP PDO setup', 2);
  assert.equal(matched.length, 2);
  assert.equal(matched[0].id, '2');
  assert.ok(matched.every((m) => m.active));
});
