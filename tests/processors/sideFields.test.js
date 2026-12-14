import { describe, expect, it } from 'vitest';
import { dateFields, parseScore, sideFields } from '@/utils/matchFetchHelpers/processors/shared';
import { processSportlinkApiData } from '@/utils/matchFetchHelpers/processors/sportlinkApi';
import { processSportlinkProxyData } from '@/utils/matchFetchHelpers/processors/sportlinkProxy';
import { getDateThreshold } from '@/utils/matchFetchHelpers/mainFetchers';
import proxyProgram from '../fixtures/sportlinkProxyProgram.json';
import proxyResults from '../fixtures/sportlinkProxyResults.json';

const NOW = new Date('2026-10-18T13:00:00+02:00');

describe('shared row fields', () => {
  it('parses scores and derives the result for the own club', () => {
    expect(parseScore('3 - 1')).toEqual([3, 1]);
    expect(parseScore('--')).toBeNull();
    expect(sideFields({ homeIsOwn: false, awayIsOwn: true, home: 'A', away: 'Club 1', score: '3-1' })).toEqual({
      kant: 'uit', eigenTeam: 'Club 1', tegenstander: 'A', resultaat: 'verlies',
    });
    expect(sideFields({ homeIsOwn: true, awayIsOwn: false, home: 'Club', away: 'B', score: '2-2' }).resultaat).toBe('gelijk');
    expect(sideFields({ homeIsOwn: false, awayIsOwn: false, home: 'A', away: 'B' }).kant).toBeNull();
  });

  it('formats date and time, also for +0200 offsets', () => {
    expect(dateFields('2026-10-20T14:30:00+0200')).toMatchObject({ tijd: '14:30', dag: 'di 20 okt' });
    expect(dateFields('nonsense')).toEqual({ datumIso: null, dag: '', tijd: '' });
  });
});

describe('own club detection in the processors', () => {
  it('Sportlink Proxy: by club id', async () => {
    const { now, dateThreshold } = getDateThreshold('info', { programmaDagen: 7 }, NOW);
    const rows = await processSportlinkProxyData(proxyProgram, 'info', dateThreshold, now, null, { clubId: 'CLUB-1' });
    expect(rows.find((r) => r.id === 'PM-1')).toMatchObject({ kant: 'thuis', eigenTeam: 'SV Test 1', tegenstander: 'FC Gast 1', tijd: '14:30' });
    expect(rows.find((r) => r.id === 'PM-3')).toMatchObject({ kant: 'uit', eigenTeam: 'SV Test 3' });

    const { dateThreshold: past } = getDateThreshold('results', { uitslagDagen: 7 }, NOW);
    const results = await processSportlinkProxyData(proxyResults, 'results', past, now, null, { clubId: 'CLUB-1' });
    expect(results[0]).toMatchObject({ uitslag: '3-1', resultaat: 'winst' });
  });

  it('Sportlink API: by teamnaam, keeping the logo URLs', () => {
    const data = [{
      wedstrijdcode: 'X1', wedstrijddatum: '2026-10-20T14:30:00+0200', teamnaam: 'Club JO11-1',
      thuisteam: 'FC Gast JO11-2', uitteam: 'Club JO11-1', competitiesoort: 'regulier',
      thuisteamlogo: 'https://logoapi.voetbal.nl/logo.php?clubcode=ABC',
    }];
    const { now, dateThreshold } = getDateThreshold('info', { programmaDagen: 7 }, NOW);
    const [match] = processSportlinkApiData(data, 'info', dateThreshold, now, {});
    expect(match).toMatchObject({ kant: 'uit', eigenTeam: 'Club JO11-1', tegenstander: 'FC Gast JO11-2' });
    expect(match.thuisteamlogo).toBe('https://logoapi.voetbal.nl/logo.php?clubcode=ABC');
  });
});
