import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/** Fixed Tailwind palette steps that stay light when `cp-*` text flips in dark mode. */
const FORBIDDEN_TINTS = [
  'bg-primary-50',
  'bg-primary-100',
  'bg-red-50',
  'border-primary-200',
  'border-red-200',
] as const;

function tsxFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...tsxFiles(full));
      continue;
    }
    if (entry.endsWith('.tsx')) {
      files.push(full);
    }
  }
  return files;
}

describe('fixed light tints', () => {
  it('are not used in src tsx — soft surfaces go through cp tint tokens', () => {
    const srcRoot = path.resolve(process.cwd(), 'src');
    const hits: string[] = [];
    for (const file of tsxFiles(srcRoot)) {
      const text = readFileSync(file, 'utf8');
      for (const tint of FORBIDDEN_TINTS) {
        if (text.includes(tint)) {
          hits.push(`${path.relative(srcRoot, file)} contains ${tint}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });
});
