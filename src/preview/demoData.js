/**
 * Sample rows for the live preview in the style settings, in the same shape
 * the processors produce. Dates are relative to now so the preview never looks stale.
 */
import { dateFields, sideFields } from '@/utils/matchFetchHelpers/processors/shared';
import { formatDateTime, formatNevoboDate } from '@/utils/formatDateType';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function at(offsetMs, hour, minute = 0) {
  const date = new Date(Date.now() + offsetMs);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function match(id, iso, home, away, own, extra = {}) {
  const score = extra.uitslag ?? null;
  return {
    id,
    wedstrijddatum: formatDateTime(iso),
    datumopgemaakt: formatNevoboDate(iso),
    thuisteam: home,
    uitteam: away,
    thuisteamlogo: null,
    uitteamlogo: null,
    competitiesoort: 'Competitie',
    ...dateFields(iso),
    ...sideFields({ homeIsOwn: own === 'home', awayIsOwn: own === 'away', home, away, score }),
    ...extra,
  };
}

export function demoProgram() {
  return [
    match('demo-p1', at(DAY, 10, 30), 'Jouw Club 1', 'VV De Buren 1', 'home', { veld: 'Veld 1', kleedkamerthuisteam: '3', kleedkameruitteam: '4' }),
    match('demo-p2', at(DAY, 12, 0), 'SV Noordwijk JO15-1', 'Jouw Club JO15-1', 'away', { competitiesoort: 'Beker' }),
    match('demo-p3', at(2 * DAY, 14, 30), 'Jouw Club 2', 'FC Oosterpark 3', 'home', { veld: 'Veld 2' }),
    match('demo-p4', at(3 * DAY, 19, 0), 'Jouw Club VR1', 'Sportclub Zuid VR1', 'home', { veld: 'Kunstgras' }),
  ];
}

export function demoResults() {
  return [
    match('demo-r1', at(-DAY, 14, 30), 'Jouw Club 1', 'RKSV Westhoek 1', 'home', { uitslag: '3-1' }),
    match('demo-r2', at(-DAY, 11, 0), 'VV Molenwijk JO13-2', 'Jouw Club JO13-2', 'away', { uitslag: '2-2' }),
    match('demo-r3', at(-2 * DAY, 10, 0), 'Jouw Club 3', 'FC Polder 4', 'home', { uitslag: '0-2' }),
  ];
}

export function demoPrematch() {
  return [
    match('demo-m1', at(HOUR, new Date().getHours() + 1), 'Jouw Club 1', 'VV De Buren 1', 'home', { veld: 'Veld 1', kleedkamerthuisteam: '3', kleedkameruitteam: '4' }),
    match('demo-m2', at(HOUR, new Date().getHours() + 2), 'Jouw Club JO11-1', 'FC Oosterpark JO11-2', 'home', { veld: 'Veld 2', kleedkamerthuisteam: '1', kleedkameruitteam: '2' }),
  ];
}

export const DEMO_ROWS = {
  program: demoProgram,
  results: demoResults,
  prematch: demoPrematch,
  team: () => ({ program: demoProgram(), results: demoResults() }),
};
