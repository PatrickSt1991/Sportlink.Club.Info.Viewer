import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  buildThemeVars,
  contrastRatio,
  readableText,
  resolveLayout,
  resolveScheme,
  THEMES,
} from '@/theme/themes';
import { defaultConfig } from '@/config';

const AA = 4.5;

describe('theme resolution', () => {
  it('defaults to the classic look with the table layout (existing setups)', () => {
    const config = defaultConfig;
    expect(config.theme).toBe('classic');
    expect(resolveLayout(config)).toBe('table');
    expect(resolveScheme(config)).toBe('light');
  });

  it('uses the preset layout unless one is set explicitly', () => {
    expect(resolveLayout({ theme: 'modern' })).toBe('cards');
    expect(resolveLayout({ theme: 'compact' })).toBe('list');
    expect(resolveLayout({ theme: 'modern', layout: 'table' })).toBe('table');
    expect(resolveLayout({ theme: 'bogus', layout: 'bogus' })).toBe('table');
  });

  it('follows the visitor in auto mode and keeps the dark preset dark', () => {
    expect(resolveScheme({ theme: 'modern', themeMode: 'auto' }, true)).toBe('dark');
    expect(resolveScheme({ theme: 'modern', themeMode: 'auto' }, false)).toBe('light');
    expect(resolveScheme({ theme: 'dark', themeMode: 'light' }, false)).toBe('dark');
  });

  it('only applies the per-column colours to the classic preset', () => {
    const classic = buildThemeVars({ theme: 'classic', leftBoxColor: '#123456', ownTeamBg: '#00ff00' });
    expect(classic['--scv-col-left-bg']).toBe('#123456');
    expect(classic['--scv-own-bg']).toBe('#00ff00');

    const modern = buildThemeVars({ theme: 'modern', leftBoxColor: '#123456' });
    expect(modern['--scv-col-left-bg']).toBeUndefined();
  });

  it('turns font and radius settings into variables and clamps the radius', () => {
    const vars = buildThemeVars({ fontFamily: 'serif', borderRadius: 99 });
    expect(vars['--scv-font']).toContain('Georgia');
    expect(vars['--scv-radius']).toBe('32px');
    expect(vars['--scv-card-radius']).toBe('32px');
    expect(buildThemeVars({ borderRadius: 0 })['--scv-card-radius']).toBe('8px');
    expect(buildThemeVars({ fontFamily: 'default', borderRadius: '' })['--scv-radius']).toBeUndefined();
  });

  it('falls back to the default club colours on invalid input', () => {
    const vars = buildThemeVars({ primaryColor: 'red; background: url(x)' });
    expect(vars['--scv-primary']).toBe('#1d4ed8');
  });
});

describe('WCAG AA contrast', () => {
  it('picks readable text for any club colour', () => {
    for (let r = 0; r <= 255; r += 17) {
      for (let g = 0; g <= 255; g += 17) {
        for (let b = 0; b <= 255; b += 17) {
          const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
          expect(contrastRatio(hex, readableText(hex))).toBeGreaterThanOrEqual(AA);
        }
      }
    }
  });

  it('every preset palette in style.css meets AA for body and muted text', () => {
    const css = readFileSync(fileURLToPath(new URL('../src/style.css', import.meta.url)), 'utf8');
    const block = (selector) => {
      const start = css.indexOf(`${selector} {`);
      return css.slice(start, css.indexOf('}', start));
    };
    const token = (text, name) => new RegExp(`--scv-${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(text)?.[1];

    const light = block('.scv-root');
    const dark = block('.scv-root[data-scv-scheme="dark"]');

    for (const palette of [light, dark]) {
      const text = token(palette, 'text');
      const muted = token(palette, 'text-muted');
      for (const surface of ['surface', 'surface-alt']) {
        expect(contrastRatio(text, token(palette, surface))).toBeGreaterThanOrEqual(AA);
        expect(contrastRatio(muted, token(palette, surface))).toBeGreaterThanOrEqual(AA);
      }
    }
    // Dark canvas behind the dark presets
    expect(contrastRatio(token(dark, 'text'), token(dark, 'canvas'))).toBeGreaterThanOrEqual(AA);
    // Win/loss badges: white text in light, dark text in dark
    expect(contrastRatio(token(light, 'win'), '#ffffff')).toBeGreaterThanOrEqual(AA);
    expect(contrastRatio(token(light, 'loss'), '#ffffff')).toBeGreaterThanOrEqual(AA);
    expect(contrastRatio(token(dark, 'win'), '#0f172a')).toBeGreaterThanOrEqual(AA);
    expect(contrastRatio(token(dark, 'loss'), '#0f172a')).toBeGreaterThanOrEqual(AA);
    expect(contrastRatio(token(light, 'draw'), '#ffffff')).toBeGreaterThanOrEqual(AA);
    expect(contrastRatio(token(dark, 'draw'), '#0f172a')).toBeGreaterThanOrEqual(AA);
  });

  it('avoids CSS the Samsung TV browser (Chromium 56) cannot parse outside @supports', () => {
    const css = readFileSync(fileURLToPath(new URL('../src/style.css', import.meta.url)), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/@supports[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*(?:@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\})?[^{}]*\}/g, '');
    expect(css).not.toMatch(/\binset\s*:/);
    expect(css).not.toMatch(/(^|[^-])\bgap\s*:/m);
    expect(css).not.toMatch(/\b(min|max|clamp)\(/);
    expect(css).not.toMatch(/display:\s*grid/);
  });

  it('defines every preset in the stylesheet', () => {
    const css = readFileSync(fileURLToPath(new URL('../src/style.css', import.meta.url)), 'utf8');
    for (const id of Object.keys(THEMES)) {
      expect(css).toContain(`[data-scv-theme="${id}"]`);
    }
  });
});
