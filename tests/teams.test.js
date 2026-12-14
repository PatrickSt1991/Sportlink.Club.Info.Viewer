import { describe, expect, it } from 'vitest';
import { filterByTeams, nextMatchPerTeam, parseTeamList, teamMatches } from '@/utils/teams';

const NOW = new Date('2026-10-18T13:00:00+02:00');
const row = (id, iso, home, away, kant, extra = {}) => ({
  id,
  datumIso: new Date(iso).toISOString(),
  thuisteam: home,
  uitteam: away,
  kant,
  eigenTeam: kant === 'thuis' ? home : kant === 'uit' ? away : null,
  ...extra,
});

const program = [
  row('p3', '2026-10-25T10:00:00+02:00', 'Club JO11-1', 'FC Gast', 'thuis'),
  row('p1', '2026-10-19T10:00:00+02:00', 'Club 1', 'VV Buren 1', 'thuis'),
  row('p2', '2026-10-20T10:00:00+02:00', 'SV Weg JO11-2', 'Club JO11-1', 'uit'),
  row('p0', '2026-10-17T10:00:00+02:00', 'Club 1', 'Oud 1', 'thuis'),
  row('p4', '2026-10-26T10:00:00+02:00', 'Club 1', 'Later 1', 'thuis'),
];

describe('team matching', () => {
  it('matches exactly or on the end of the name, ignoring case and spaces', () => {
    expect(teamMatches('Club JO11-1', 'jo11-1')).toBe(true);
    expect(teamMatches('Club JO11-1', 'JO11 -1')).toBe(true);
    expect(teamMatches('Club JO11-12', 'JO11-1')).toBe(false);
    expect(parseTeamList(' JO11-1, Heren 1 ,')).toEqual(['JO11-1', 'Heren 1']);
  });

  it('filters rows by own team', () => {
    expect(filterByTeams(program, 'JO11-1').map((r) => r.id)).toEqual(['p3', 'p2']);
    expect(filterByTeams(program, '')).toHaveLength(5);
  });
});

describe('nextMatchPerTeam', () => {
  it('returns the first upcoming match per own team, in date order', () => {
    const cards = nextMatchPerTeam(program, NOW);
    expect(cards.map((c) => [c.team, c.row.id])).toEqual([
      ['Club 1', 'p1'],
      ['Club JO11-1', 'p2'],
    ]);
  });
});
