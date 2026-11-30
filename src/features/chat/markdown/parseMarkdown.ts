/**
 * Safe Markdown subset parser. Produces a tree of nodes that React renders
 * as elements. Raw HTML is never interpreted — angle brackets stay text.
 */

export type InlineNode =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: InlineNode[] }
  | { type: 'em'; children: InlineNode[] }
  | { type: 'code'; value: string }
  | { type: 'link'; href: string; children: InlineNode[] };

export type BlockNode =
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'heading'; level: 1 | 2 | 3; children: InlineNode[] }
  | { type: 'code_block'; language: string; value: string }
  | { type: 'blockquote'; children: BlockNode[] }
  | { type: 'list'; ordered: boolean; items: InlineNode[][] }
  | { type: 'hr' }
  | {
      type: 'table';
      header: InlineNode[][];
      rows: InlineNode[][][];
    };

export type MarkdownDoc = BlockNode[];

const SAFE_LINK = /^(https?:|mailto:)/i;

export function isSafeHref(href: string): boolean {
  return SAFE_LINK.test(href.trim());
}

function parseInline(input: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let i = 0;

  const pushText = (value: string): void => {
    if (!value) return;
    const last = nodes[nodes.length - 1];
    if (last?.type === 'text') {
      last.value += value;
    } else {
      nodes.push({ type: 'text', value });
    }
  };

  while (i < input.length) {
    const ch = input[i]!;

    // Inline code
    if (ch === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1) {
        nodes.push({ type: 'code', value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
      pushText(ch);
      i += 1;
      continue;
    }

    // Links [text](url)
    if (ch === '[') {
      const closeBracket = input.indexOf(']', i + 1);
      if (
        closeBracket !== -1 &&
        input[closeBracket + 1] === '(' &&
        input.indexOf(')', closeBracket + 2) !== -1
      ) {
        const closeParen = input.indexOf(')', closeBracket + 2);
        const label = input.slice(i + 1, closeBracket);
        const href = input.slice(closeBracket + 2, closeParen);
        if (isSafeHref(href)) {
          nodes.push({
            type: 'link',
            href: href.trim(),
            children: parseInline(label),
          });
          i = closeParen + 1;
          continue;
        }
        // Unsafe or non-http(s)/mailto — render as literal text
        pushText(input.slice(i, closeParen + 1));
        i = closeParen + 1;
        continue;
      }
      pushText(ch);
      i += 1;
      continue;
    }

    // Bold **...**
    if (ch === '*' && input[i + 1] === '*') {
      const end = input.indexOf('**', i + 2);
      if (end !== -1) {
        nodes.push({
          type: 'strong',
          children: parseInline(input.slice(i + 2, end)),
        });
        i = end + 2;
        continue;
      }
      pushText('**');
      i += 2;
      continue;
    }

    // Emphasis *...* or _..._
    if (ch === '*' || ch === '_') {
      const marker = ch;
      const end = input.indexOf(marker, i + 1);
      if (end !== -1 && end > i + 1) {
        nodes.push({
          type: 'em',
          children: parseInline(input.slice(i + 1, end)),
        });
        i = end + 1;
        continue;
      }
      pushText(ch);
      i += 1;
      continue;
    }

    pushText(ch);
    i += 1;
  }

  return nodes;
}

function isHr(line: string): boolean {
  return /^-{3,}\s*$/.test(line.trim()) || /^\*{3,}\s*$/.test(line.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((c) => c.trim());
}

function parseList(
  lines: string[],
  start: number,
  ordered: boolean,
): { items: InlineNode[][]; next: number } {
  const items: InlineNode[][] = [];
  let i = start;
  const pattern = ordered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*]\s+(.*)$/;

  while (i < lines.length) {
    const match = lines[i]!.match(pattern);
    if (!match) break;
    items.push(parseInline(match[1] ?? ''));
    i += 1;
  }
  return { items, next: i };
}

function parseBlockquote(
  lines: string[],
  start: number,
): { blocks: BlockNode[]; next: number } {
  const quoted: string[] = [];
  let i = start;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.startsWith('>')) break;
    quoted.push(line.replace(/^>\s?/, ''));
    i += 1;
  }
  return { blocks: parseBlocks(quoted.join('\n')), next: i };
}

function parseBlocks(source: string): BlockNode[] {
  const normalized = source.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks: BlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;

    if (line.trim() === '') {
      i += 1;
      continue;
    }

    // Fenced code
    const fenceMatch = line.match(/^```(\w*)\s*$/);
    if (fenceMatch) {
      const language = fenceMatch[1] ?? '';
      const body: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i]!.startsWith('```')) {
        body.push(lines[i]!);
        i += 1;
      }
      if (i < lines.length) {
        i += 1; // closing fence
      }
      blocks.push({ type: 'code_block', language, value: body.join('\n') });
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1]!.length as 1 | 2 | 3;
      blocks.push({
        type: 'heading',
        level,
        children: parseInline(headingMatch[2] ?? ''),
      });
      i += 1;
      continue;
    }

    // HR
    if (isHr(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Blockquote
    if (line.startsWith('>')) {
      const { blocks: quoted, next } = parseBlockquote(lines, i);
      blocks.push({ type: 'blockquote', children: quoted });
      i = next;
      continue;
    }

    // Lists
    if (/^\s*[-*]\s+/.test(line)) {
      const { items, next } = parseList(lines, i, false);
      blocks.push({ type: 'list', ordered: false, items });
      i = next;
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const { items, next } = parseList(lines, i, true);
      blocks.push({ type: 'list', ordered: true, items });
      i = next;
      continue;
    }

    // Table: header + separator + rows
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1]!)
    ) {
      const header = splitTableRow(line).map(parseInline);
      i += 2;
      const rows: InlineNode[][][] = [];
      while (i < lines.length && lines[i]!.includes('|') && lines[i]!.trim() !== '') {
        rows.push(splitTableRow(lines[i]!).map(parseInline));
        i += 1;
      }
      blocks.push({ type: 'table', header, rows });
      continue;
    }

    // Paragraph (merge consecutive non-blank non-special lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const current = lines[i]!;
      if (current.trim() === '') break;
      if (current.startsWith('```')) break;
      if (/^#{1,3}\s+/.test(current)) break;
      if (isHr(current)) break;
      if (current.startsWith('>')) break;
      if (/^\s*[-*]\s+/.test(current)) break;
      if (/^\s*\d+\.\s+/.test(current)) break;
      if (
        current.includes('|') &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1]!)
      ) {
        break;
      }
      paraLines.push(current);
      i += 1;
    }

    // Soft breaks → space; trailing two spaces → hard line break.
    const joined = paraLines
      .map((l, idx) => {
        if (idx === paraLines.length - 1) return l;
        if (l.endsWith('  ')) return `${l.slice(0, -2)}\n`;
        return `${l} `;
      })
      .join('');

    blocks.push({
      type: 'paragraph',
      children: parseInline(joined),
    });
  }

  return blocks;
}

export function parseMarkdown(source: string): MarkdownDoc {
  return parseBlocks(source);
}
