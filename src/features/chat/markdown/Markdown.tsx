import type { ReactNode } from 'react';
import {
  parseMarkdown,
  type BlockNode,
  type InlineNode,
} from '@/features/chat/markdown/parseMarkdown';

function renderInline(nodes: InlineNode[], keyPrefix: string): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case 'text': {
        // Preserve hard line breaks encoded as \n in text nodes.
        const parts = node.value.split('\n');
        if (parts.length === 1) {
          return <span key={key}>{node.value}</span>;
        }
        return (
          <span key={key}>
            {parts.map((part, partIndex) => (
              <span key={`${key}-p${partIndex}`}>
                {part}
                {partIndex < parts.length - 1 ? <br /> : null}
              </span>
            ))}
          </span>
        );
      }
      case 'strong':
        return (
          <strong key={key} className="font-semibold">
            {renderInline(node.children, key)}
          </strong>
        );
      case 'em':
        return <em key={key}>{renderInline(node.children, key)}</em>;
      case 'code':
        return (
          <code
            key={key}
            className="rounded-cp px-1 py-0.5 bg-cp-canvas text-[0.9em] font-mono text-cp-text"
          >
            {node.value}
          </code>
        );
      case 'link':
        return (
          <a
            key={key}
            href={node.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cp-accent underline underline-offset-2"
          >
            {renderInline(node.children, key)}
          </a>
        );
      default: {
        const _exhaustive: never = node;
        return _exhaustive;
      }
    }
  });
}

function renderBlocks(blocks: BlockNode[], keyPrefix: string): ReactNode[] {
  return blocks.map((block, index) => {
    const key = `${keyPrefix}-b${index}`;
    switch (block.type) {
      case 'paragraph':
        return (
          <p key={key} className="mb-2 last:mb-0 whitespace-pre-wrap">
            {renderInline(block.children, key)}
          </p>
        );
      case 'heading': {
        const className =
          block.level === 1
            ? 'text-lg font-semibold mb-2 text-cp-text'
            : block.level === 2
              ? 'text-base font-semibold mb-2 text-cp-text'
              : 'text-[15px] font-semibold mb-1.5 text-cp-text';
        if (block.level === 1) {
          return (
            <h1 key={key} className={className}>
              {renderInline(block.children, key)}
            </h1>
          );
        }
        if (block.level === 2) {
          return (
            <h2 key={key} className={className}>
              {renderInline(block.children, key)}
            </h2>
          );
        }
        return (
          <h3 key={key} className={className}>
            {renderInline(block.children, key)}
          </h3>
        );
      }
      case 'code_block':
        return (
          <pre
            key={key}
            className="mb-2 last:mb-0 overflow-x-auto rounded-cp bg-cp-canvas border border-cp-border p-3 text-[13px] font-mono text-cp-text"
          >
            <code>{block.value}</code>
          </pre>
        );
      case 'blockquote':
        return (
          <blockquote
            key={key}
            className="mb-2 last:mb-0 border-l-2 border-cp-border pl-3 text-cp-muted"
          >
            {renderBlocks(block.children, key)}
          </blockquote>
        );
      case 'list': {
        const ListTag = block.ordered ? 'ol' : 'ul';
        return (
          <ListTag
            key={key}
            className={`mb-2 last:mb-0 pl-5 ${block.ordered ? 'list-decimal' : 'list-disc'}`}
          >
            {block.items.map((item, itemIndex) => (
              <li key={`${key}-i${itemIndex}`} className="mb-0.5">
                {renderInline(item, `${key}-i${itemIndex}`)}
              </li>
            ))}
          </ListTag>
        );
      }
      case 'hr':
        return <hr key={key} className="my-3 border-cp-border" />;
      case 'table':
        return (
          <div key={key} className="mb-2 last:mb-0 overflow-x-auto max-w-full">
            <table className="min-w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-cp-border">
                  {block.header.map((cell, cellIndex) => (
                    <th
                      key={`${key}-h${cellIndex}`}
                      className="px-2 py-1.5 font-semibold text-cp-text whitespace-nowrap"
                    >
                      {renderInline(cell, `${key}-h${cellIndex}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={`${key}-r${rowIndex}`} className="border-b border-cp-border/60">
                    {row.map((cell, cellIndex) => (
                      <td
                        key={`${key}-r${rowIndex}-c${cellIndex}`}
                        className="px-2 py-1.5 text-cp-text whitespace-nowrap"
                      >
                        {renderInline(cell, `${key}-r${rowIndex}-c${cellIndex}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      default: {
        const _exhaustive: never = block;
        return _exhaustive;
      }
    }
  });
}

export type MarkdownProps = {
  text: string;
  className?: string;
};

/**
 * Render a Markdown subset as React elements.
 * Never uses dangerouslySetInnerHTML; raw HTML stays literal text.
 */
export function Markdown({ text, className = '' }: MarkdownProps) {
  const blocks = parseMarkdown(text);
  return (
    <div className={`text-[15px] leading-relaxed text-cp-text ${className}`.trim()}>
      {renderBlocks(blocks, 'md')}
    </div>
  );
}
