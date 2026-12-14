import { formatCompType } from '@/utils/formatCompType.js';
import { formatDateTime, formatNevoboDate } from '@/utils/formatDateType.js';
import noImage from '@/assets/no_image.png';
import { dateFields, inWindow, rowId, sideFields } from './shared';

const lastNamePart = (name) => {
  const parts = String(name ?? '').split(/\s*\/+\s*/);
  return parts[parts.length - 1].trim();
};

/** Is this Nevobo team part of the configured club (organisatiecode)? */
function isOwnClub(team, clubCode) {
  if (!clubCode) return false;
  const club = team?._embedded?.vereniging;
  const code = String(clubCode).toLowerCase();
  if (club?.organisatiecode && String(club.organisatiecode).toLowerCase() === code) return true;
  const href = club?._links?.self?.href || team?._links?.vereniging?.href || '';
  return String(href).toLowerCase().endsWith(`/${code}`);
}

export const processNevoboProxyData = (data, fetchType, dateThreshold, now, config = null) => {
  try {
    return data._embedded.items
      .filter((item) => inWindow(new Date(item.datum), fetchType, now, dateThreshold))
      .map((item) => {
        const home = item._embedded.pouleindeling_thuis._embedded.team;
        const away = item._embedded.pouleindeling_uit._embedded.team;
        const thuisteam = lastNamePart(home.naam);
        const uitteam = lastNamePart(away.naam);
        const uitslag = fetchType === 'results' ? item.uitslag?.code : undefined;

        return {
          id: rowId(item.uuid ?? item.id ?? item['@id'], item.datum, home.naam, away.naam),
          wedstrijddatum: fetchType === 'info' ? formatDateTime(item.tijd) : formatNevoboDate(item.datum),
          uitslag,
          datumopgemaakt: fetchType === 'results' ? formatNevoboDate(item.datum) : undefined,
          thuisteam,
          uitteam,
          thuisteamlogo: home._embedded?.vereniging?._links?.logo_url?.href || noImage,
          uitteamlogo: away._embedded?.vereniging?._links?.logo_url?.href || noImage,
          competitiesoort: formatCompType(item._embedded?.poule?._embedded?.regio?.omschrijving || ''),
          veld: item._embedded?.speelveld?.aanduiding || undefined,
          ...dateFields(item.tijd || item.datum),
          ...sideFields({
            homeIsOwn: isOwnClub(home, config?.clubIdentifer),
            awayIsOwn: isOwnClub(away, config?.clubIdentifer),
            home: thuisteam,
            away: uitteam,
            score: uitslag,
          }),
        };
      });
  } catch (error) {
    console.error('Unexpected data format on Nevobo Proxy:', error);
    return [];
  }
};
