import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Markdown } from '@/features/chat/markdown/Markdown';
import { parseMarkdown } from '@/features/chat/markdown/parseMarkdown';

describe('Markdown', () => {
  it('renders headings, bold, em, code, lists, blockquote, hr, and tables', () => {
    const text = [
      '# Title',
      '',
      '## Sub',
      '',
      '### Smaller',
      '',
      'This is **bold** and *italic* and _also_ and `code`.',
      '',
      '- one',
      '- two',
      '',
      '1. first',
      '2. second',
      '',
      '> quoted',
      '',
      '---',
      '',
      '```',
      'const x = 1;',
      '```',
      '',
      '| A | B |',
      '| --- | --- |',
      '| 1 | 2 |',
    ].join('\n');

    const { container } = render(<Markdown text={text} />);

    expect(container.querySelector('h1')).toHaveTextContent('Title');
    expect(container.querySelector('h2')).toHaveTextContent('Sub');
    expect(container.querySelector('h3')).toHaveTextContent('Smaller');
    expect(container.querySelector('strong')).toHaveTextContent('bold');
    expect(container.querySelectorAll('em').length).toBeGreaterThanOrEqual(2);
    expect(container.querySelector('code')).toHaveTextContent('code');
    expect(container.querySelector('ul')).toBeTruthy();
    expect(container.querySelector('ol')).toBeTruthy();
    expect(container.querySelector('blockquote')).toHaveTextContent('quoted');
    expect(container.querySelector('hr')).toBeTruthy();
    expect(container.querySelector('pre')).toHaveTextContent('const x = 1;');
    expect(container.querySelector('table')).toBeTruthy();
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('keeps raw HTML as literal text with no script/img elements', () => {
    const { container } = render(
      <Markdown text={'<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>'} />,
    );

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('<script>alert(1)</script>');
    expect(container.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('does not turn javascript: links into anchors', () => {
    const { container } = render(
      <Markdown text={'[click](javascript:alert(1))'} />,
    );
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toContain('[click](javascript:alert(1))');
  });

  it('renders safe http links with rel noopener', () => {
    render(<Markdown text={'[docs](https://example.com/docs)'} />);
    const link = screen.getByRole('link', { name: 'docs' });
    expect(link).toHaveAttribute('href', 'https://example.com/docs');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders unclosed bold markers literally', () => {
    const { container } = render(<Markdown text={'unclosed **bold'} />);
    expect(container.querySelector('strong')).toBeNull();
    expect(container.textContent).toContain('**bold');
  });

  it('parseMarkdown supports mailto links', () => {
    const doc = parseMarkdown('[mail](mailto:a@example.com)');
    const para = doc[0];
    expect(para?.type).toBe('paragraph');
    if (para?.type === 'paragraph') {
      expect(para.children[0]).toMatchObject({
        type: 'link',
        href: 'mailto:a@example.com',
      });
    }
  });
});
