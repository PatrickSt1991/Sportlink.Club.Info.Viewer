import defaultImg from '@/assets/voetbal.jpg';
import { normalizeTheme, resolveScheme } from '@/theme/themes';

/** Plain page colour behind the Modern, Compact and Donker styles. */
export const CANVAS = { light: '#e9eef5', dark: '#0b1220' };

/** Calm backdrop for the settings page, whatever the style: it is a form, not a screen. */
export const SETTINGS_CANVAS = '#eef2f7';

export function backgroundUrlFor(config) {
  if (config?.selectedBackground === 'custom') return config.customBackgroundUrl || defaultImg;
  return config?.selectedBackground || defaultImg;
}

function systemPrefersDark() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Paint the page background: the chosen image for the classic style, a plain
 * colour for the other styles.
 */
export function applyBackground(config, systemDark = systemPrefersDark(), { settings = false } = {}) {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  html.style.minHeight = '100vh';

  if (settings) {
    html.style.background = SETTINGS_CANVAS;
    html.style.backgroundSize = '';
    return;
  }

  if (normalizeTheme(config?.theme) !== 'classic') {
    html.style.background = CANVAS[resolveScheme(config, systemDark)];
    html.style.backgroundSize = '';
    return;
  }

  const url = backgroundUrlFor(config);
  html.style.background = `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(${url}) no-repeat center center`;
  html.style.backgroundSize = 'cover';
}
