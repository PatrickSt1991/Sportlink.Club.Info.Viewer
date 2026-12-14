import { formatCompType } from '@/utils/formatCompType.js';
import { formatDateTime, formatNevoboDate } from '@/utils/formatDateType.js';
import { dateFields, inWindow, normalizeOffset, rowId, sameTeam, sideFields } from './shared';

/**
 * data.sportlink.com only returns the club's own matches; `teamnaam` is the
 * own team. When it is missing, a match at the own accommodation is a home match.
 */
function apiSide(item, config) {
  if (item.teamnaam) {
    return { homeIsOwn: sameTeam(item.thuisteam, item.teamnaam), awayIsOwn: sameTeam(item.uitteam, item.teamnaam) };
  }
  if (config?.sportLocatie && item.accommodatie) {
    const home = item.accommodatie === config.sportLocatie;
    return { homeIsOwn: home, awayIsOwn: !home };
  }
  return { homeIsOwn: false, awayIsOwn: false };
}

export const processSportlinkApiData = (data, fetchType, dateThreshold, now, config = null) => {
  try {
    return data
      .filter((item) => inWindow(new Date(normalizeOffset(item.wedstrijddatum)), fetchType, now, dateThreshold))
      .map((item) => ({
        ...item,
        id: rowId(item.wedstrijdcode, item.wedstrijddatum, item.thuisteam, item.uitteam),
        competitiesoort: formatCompType(item.competitiesoort),
        wedstrijddatum: formatDateTime(normalizeOffset(item.wedstrijddatum)),
        datumopgemaakt: fetchType === 'results' ? formatNevoboDate(normalizeOffset(item.wedstrijddatum)) : undefined,
        ...dateFields(item.wedstrijddatum),
        ...sideFields({
          ...apiSide(item, config),
          home: item.thuisteam,
          away: item.uitteam,
          score: fetchType === 'results' ? item.uitslag : null,
        }),
      }));
  } catch (error) {
    console.error('Unexpected data format on Sportlink API:', error);
    return [];
  }
};
