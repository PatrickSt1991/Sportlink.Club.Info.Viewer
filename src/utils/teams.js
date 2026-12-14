/**
 * Team helpers for the team filter and the next-match screen.
 * They work on processed rows (see processors/shared.js: eigenTeam, kant, datumIso).
 */

const normalize = (value) => String(value ?? '').toLowerCase().replace(/\s+/g, '');

/** "JO11-1, Heren 1" → ['JO11-1', 'Heren 1'] */
export function parseTeamList(value) {
  return String(value ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Does a team name match a filter? Exact, or the name ends with the filter so
 * "JO11-1" matches "VV Jouw Club JO11-1".
 */
export function teamMatches(name, filter) {
  const n = normalize(name);
  const f = normalize(filter);
  return !!n && !!f && (n === f || n.endsWith(f));
}

/** The club's own team in a row; when unknown both teams are candidates. */
export const ownTeamsOf = (row) => (row.eigenTeam ? [row.eigenTeam] : [row.thuisteam, row.uitteam].filter(Boolean));

/** Keep rows that involve one of the teams in `filters` (empty = keep all). */
export function filterByTeams(rows, filters) {
  const list = Array.isArray(filters) ? filters : parseTeamList(filters);
  if (list.length === 0) return rows;
  return rows.filter((row) => ownTeamsOf(row).some((name) => list.some((filter) => teamMatches(name, filter))));
}

const time = (row) => (row.datumIso ? Date.parse(row.datumIso) : Number.NaN);

/** Rows sorted by date (ascending; descending with `desc`). Rows without a date go last. */
export function sortByDate(rows, desc = false) {
  return [...rows].sort((a, b) => {
    const ta = time(a);
    const tb = time(b);
    if (Number.isNaN(ta)) return 1;
    if (Number.isNaN(tb)) return -1;
    return desc ? tb - ta : ta - tb;
  });
}

/**
 * The first upcoming match of every own team, in date order.
 * Matches between two own teams count for both.
 */
export function nextMatchPerTeam(rows, now = new Date()) {
  const seen = new Map();
  for (const row of sortByDate(rows)) {
    if (!(time(row) >= now.getTime())) continue;
    for (const team of ownTeamsOf(row)) {
      const key = normalize(team);
      if (!seen.has(key)) seen.set(key, { team, row });
    }
  }
  return [...seen.values()];
}
