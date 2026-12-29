import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkdownBlocks, sanitizeHref } from './markdown';

test('splits prose and fenced code blocks cleanly', () => {
  const input = 'Intro line\n\n```php\necho "hi";\n```\n\nClosing line';
  const blocks = parseMarkdownBlocks(input);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'paragraph');
  assert.deepEqual(blocks[1], { type: 'code', lang: 'php', content: 'echo "hi";' });
  assert.equal(blocks[2].type, 'paragraph');
});

test('blocks javascript and data URLs in sanitizeHref', () => {
  assert.equal(sanitizeHref('javascript:alert(1)'), '#');
  assert.equal(sanitizeHref('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(sanitizeHref('https://ollama.com'), 'https://ollama.com');
  assert.equal(sanitizeHref('/history.php'), '/history.php');
});
