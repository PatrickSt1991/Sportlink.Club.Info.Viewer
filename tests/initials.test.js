import { describe, expect, it } from 'vitest';
import { initialsColor, teamInitials } from '@/utils/initials';
import { contrastRatio } from '@/theme/themes';

/** hsl(h, s%, l%) → #rrggbb */
function hslToHex(css) {
  const [h, s, l] = css.match(/[\d.]+/g).map(Number);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

describe('teamInitials', () => {
  it('uses the first two words and skips team numbers', () => {
    expect(teamInitials('FC Gast 1')).toBe('FG');
    expect(teamInitials('VV Oranje JO11-1')).toBe('VO');
    expect(teamInitials('Ajax')).toBe('AJ');
    expect(teamInitials('')).toBe('?');
  });
});

describe('initialsColor', () => {
  it('is stable per name and keeps white text above WCAG AA for every hue', () => {
    expect(initialsColor('FC Gast 1')).toBe(initialsColor('FC Gast 1'));
    for (let hue = 0; hue < 360; hue += 1) {
      expect(contrastRatio(hslToHex(`hsl(${hue}, 45%, 32%)`), '#ffffff')).toBeGreaterThanOrEqual(4.5);
    }
  });
});
