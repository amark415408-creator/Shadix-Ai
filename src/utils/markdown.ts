export type MarkdownBlock =
  | { type: 'code'; lang: string; content: string }
  | { type: 'paragraph'; content: string };

/**
 * Splits text safely into prose paragraphs and fenced code blocks without ever
 * producing raw injectable HTML.
 */
export function parseMarkdownBlocks(input: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const regex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      const prose = input.slice(lastIndex, match.index).trim();
      if (prose) blocks.push({ type: 'paragraph', content: prose });
    }
    blocks.push({
      type: 'code',
      lang: match[1] || 'text',
      content: match[2].replace(/\n$/, ''),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    const tail = input.slice(lastIndex).trim();
    if (tail) blocks.push({ type: 'paragraph', content: tail });
  }

  if (blocks.length === 0 && input.trim()) {
    blocks.push({ type: 'paragraph', content: input });
  }

  return blocks;
}

export function sanitizeHref(raw: string): string {
  const trimmed = raw.trim();
  if (/^(https?:\/\/|\/)/i.test(trimmed)) {
    return trimmed;
  }
  return '#';
}
