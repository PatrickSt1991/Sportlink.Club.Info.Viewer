/**
 * Theme presets and the CSS custom properties the app root receives.
 *
 * The presets themselves (spacing, radius, shadows, light/dark palettes) live in
 * style.css under [data-scv-theme] and [data-scv-scheme]. This module only
 * resolves which preset, scheme and layout apply, and turns the settings
 * (club colours, font, corner radius, column colours) into inline variables.
 *
 * Samsung TVs run Chromium 56: no CSS min()/max()/clamp(), so values that need
 * them are computed here.
 */

export const THEMES = {
  classic: { label: 'Klassiek', layout: 'table', forcedScheme: null },
  modern: { label: 'Modern', layout: 'cards', forcedScheme: null },
  compact: { label: 'Compact', layout: 'list', forcedScheme: null },
  dark: { label: 'Donker', layout: 'cards', forcedScheme: 'dark' },
};

export const DEFAULT_THEME = 'classic';
export const THEME_MODES = ['light', 'dark', 'auto'];
export const LAYOUTS = ['table', 'cards', 'list'];

export const FONT_STACKS = {
  default: "'Inter', system-ui, -apple-system, Helvetica, Arial, sans-serif",
  inherit: 'inherit',
  serif: "Georgia, Cambria, 'Times New Roman', Times, serif",
  rounded: "ui-rounded, 'SF Pro Rounded', 'Nunito', 'Segoe UI', system-ui, sans-serif",
  condensed: "'Roboto Condensed', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
};

export const DEFAULT_PRIMARY = '#1d4ed8';
export const DEFAULT_ACCENT = '#f59e0b';

/** Classic column sections and the CSS variable stem each one uses. */
const COLUMN_SECTIONS = {
  left: 'left',
  leftMid: 'left-mid',
  mid: 'mid',
  rightMid: 'right-mid',
  right: 'right',
};

export const normalizeTheme = (value) => (Object.prototype.hasOwnProperty.call(THEMES, value) ? value : DEFAULT_THEME);
export const normalizeMode = (value) => (THEME_MODES.includes(value) ? value : 'light');
export const normalizeLayout = (value) => (LAYOUTS.includes(value) ? value : '');

/** An explicit layout setting wins; otherwise the preset decides. */
export function resolveLayout(config) {
  return normalizeLayout(config?.layout) || THEMES[normalizeTheme(config?.theme)].layout;
}

/** 'light' or 'dark' for this config; `systemDark` is the visitor's OS preference. */
export function resolveScheme(config, systemDark = false) {
  const theme = THEMES[normalizeTheme(config?.theme)];
  if (theme.forcedScheme) return theme.forcedScheme;
  const mode = normalizeMode(config?.themeMode);
  if (mode === 'auto') return systemDark ? 'dark' : 'light';
  return mode;
}

// ── Colour helpers ──────────────────────────────────────────────────────────

/** '#abc' or '#aabbcc' to [r, g, b]; null for anything else. */
export function parseHex(hex) {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex ?? '').trim());
  if (!match) return null;
  let digits = match[1];
  if (digits.length === 3) digits = digits.split('').map((d) => d + d).join('');
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16));
}

/** WCAG 2.x relative luminance. */
export function luminance(hex) {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two hex colours (1–21). */
export function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === null || lb === null) return 1;
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Dark or white text for a background, whichever contrasts more. The soft dark
 * (#0f172a) is used when it reaches WCAG AA; for the few mid-tones where it
 * does not, pure black does. For any background black or white reaches at
 * least 4.58:1, so the result always meets AA.
 */
export function readableText(background) {
  const white = contrastRatio(background, '#ffffff');
  const soft = contrastRatio(background, '#0f172a');
  if (white >= soft && white >= 4.5) return '#ffffff';
  if (soft >= 4.5) return '#0f172a';
  return contrastRatio(background, '#000000') >= white ? '#000000' : '#ffffff';
}

const validHex = (value, fallback) => (parseHex(value) ? value : fallback);

/**
 * Inline CSS variables for the app root. Preset values that are not
 * configurable stay in style.css.
 */
export function buildThemeVars(config = {}) {
  const theme = normalizeTheme(config.theme);
  const primary = validHex(config.primaryColor, DEFAULT_PRIMARY);
  const accent = validHex(config.accentColor, DEFAULT_ACCENT);

  const vars = {
    '--scv-primary': primary,
    '--scv-primary-contrast': readableText(primary),
    '--scv-accent': accent,
    '--scv-accent-contrast': readableText(accent),
  };

  const font = FONT_STACKS[config.fontFamily];
  if (font && config.fontFamily !== 'default') vars['--scv-font'] = font;

  const radius = config.borderRadius;
  if (radius !== '' && radius !== null && radius !== undefined && Number.isFinite(Number(radius))) {
    const px = Math.max(0, Math.min(32, Number(radius)));
    vars['--scv-radius'] = `${px}px`;
    vars['--scv-card-radius'] = `${Math.max(px, 8)}px`;
  }

  // The per-column colours belong to the classic look; the other presets
  // colour their tables from the palette instead.
  if (theme === 'classic') {
    for (const [section, stem] of Object.entries(COLUMN_SECTIONS)) {
      if (config[`${section}BoxColor`]) vars[`--scv-col-${stem}-bg`] = config[`${section}BoxColor`];
      if (config[`${section}BoxText`]) vars[`--scv-col-${stem}-text`] = config[`${section}BoxText`];
    }
  }

  if (config.ownTeamBg) vars['--scv-own-bg'] = config.ownTeamBg;
  if (config.ownTeamText) vars['--scv-own-text'] = config.ownTeamText;

  return vars;
}
