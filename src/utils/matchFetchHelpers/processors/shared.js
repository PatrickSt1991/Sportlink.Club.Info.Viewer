import { formatDay, formatTime } from '@/utils/formatDateType.js';

/** Stable row id for list rendering; falls back to a composite of date + teams. */
export const rowId = (explicit, ...parts) => (explicit != null && explicit !== '' ? String(explicit) : parts.join('|'));

/** Keep matches inside the window: upcoming (now..threshold) or past (threshold..now). */
export const inWindow = (date, fetchType, now, dateThreshold) =>
  fetchType === 'info' ? date >= now && date <= dateThreshold : date >= dateThreshold && date <= now;

/** Pre-match: same calendar day and inside [from, to]. */
export const inPreMatchWindow = (date, from, to) =>
  date.toDateString() === from.toDateString() && date >= from && date <= to;

/** Sportlink returns offsets like +0200; make them ISO (+02:00) so every browser parses them. */
export const normalizeOffset = (value) => String(value ?? '').replace(/([+-])(\d{2})(\d{2})$/, '$1$2:$3');

/**
 * Date fields every processor adds, used by the card/list layouts and widgets:
 *   datumIso  ISO timestamp (sorting, filtering)
 *   dag       "za 18 okt"
 *   tijd      "14:30"
 */
export function dateFields(value) {
  const date = new Date(normalizeOffset(value));
  if (Number.isNaN(date.getTime())) return { datumIso: null, dag: '', tijd: '' };
  return { datumIso: date.toISOString(), dag: formatDay(date), tijd: formatTime(date) };
}

/** "3-1", "3 - 1" or "3–1" to [3, 1]; null when there is no score yet. */
export function parseScore(score) {
  const match = /^\s*(\d+)\s*[-–:]\s*(\d+)\s*$/.exec(String(score ?? ''));
  return match ? [Number(match[1]), Number(match[2])] : null;
}

/**
 * Fields that describe the match from the club's point of view:
 *   kant          'thuis' | 'uit' | null (unknown)
 *   eigenTeam     own team name
 *   tegenstander  opponent name
 *   resultaat     'winst' | 'verlies' | 'gelijk' | null (results only)
 */
export function sideFields({ homeIsOwn, awayIsOwn, home, away, score }) {
  const kant = homeIsOwn && !awayIsOwn ? 'thuis' : awayIsOwn && !homeIsOwn ? 'uit' : null;
  const fields = {
    kant,
    eigenTeam: kant === 'uit' ? away : kant === 'thuis' ? home : null,
    tegenstander: kant === 'uit' ? home : kant === 'thuis' ? away : null,
    resultaat: null,
  };

  const parsed = parseScore(score);
  if (parsed && kant) {
    const [own, other] = kant === 'thuis' ? parsed : [parsed[1], parsed[0]];
    fields.resultaat = own > other ? 'winst' : own < other ? 'verlies' : 'gelijk';
  }
  return fields;
}

const normalizeName = (name) => String(name ?? '').trim().toLowerCase();

/** True when two team names refer to the same team (exact, case-insensitive). */
export const sameTeam = (a, b) => !!a && !!b && normalizeName(a) === normalizeName(b);
