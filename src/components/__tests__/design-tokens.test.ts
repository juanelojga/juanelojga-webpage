import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

/** Relative luminance of a hex color per the WCAG 2.x definition (0 = black, 1 = white). */
function hexToRelativeLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = hexToRelativeLuminance(hex1);
  const l2 = hexToRelativeLuminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const css = fs.readFileSync(path.resolve(__dirname, '../../css/global.css'), 'utf-8');
const themeBlock = css.match(/@theme\s+inline\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';

function token(name: string): string {
  const match = themeBlock.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`Token --${name} is not defined in @theme`);
  return match[1].trim();
}

describe('design tokens (@theme)', () => {
  it.each([
    'color-surface-primary',
    'color-surface-secondary',
    'color-surface-tertiary',
    'color-surface-band',
    'color-accent',
    'color-on-accent',
    'color-text-primary',
    'color-text-body',
    'color-text-secondary',
    'color-text-soft',
    'color-text-muted',
    'color-border',
    'color-border-strong',
  ])('defines --%s as a 6-digit hex color', name => {
    expect(token(name)).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('uses Geist for display and Geist Mono for labels', () => {
    expect(token('font-display')).toMatch(/^Geist\b/);
    expect(token('font-mono')).toContain('Geist Mono');
  });

  it.each(['text-hero', 'text-page', 'text-section', 'text-subsection', 'text-card', 'text-lead'])(
    '--%s scales fluidly with clamp()',
    name => {
      expect(token(name)).toMatch(/^clamp\(/);
    }
  );
});

describe('color contrast (WCAG AA, 4.5:1 for text)', () => {
  const surfaces = ['color-surface-primary', 'color-surface-secondary', 'color-surface-band'];
  const texts = [
    'color-text-primary',
    'color-text-body',
    'color-text-secondary',
    'color-text-soft',
    'color-text-muted',
    'color-accent',
  ];

  const pairs = surfaces.flatMap(surface => texts.map(text => [text, surface] as const));

  it.each(pairs)('%s on %s', (text, surface) => {
    expect(contrastRatio(token(text), token(surface))).toBeGreaterThanOrEqual(4.5);
  });

  it('text on the accent fill', () => {
    expect(contrastRatio(token('color-on-accent'), token('color-accent'))).toBeGreaterThanOrEqual(
      4.5
    );
  });

  it('inverted buttons (dark text on the light fill)', () => {
    expect(
      contrastRatio(token('color-surface-primary'), token('color-text-primary'))
    ).toBeGreaterThanOrEqual(4.5);
  });
});
