/**
 * CSS classes and data attributes for one match, so a custom stylesheet can
 * target e.g. home matches or wins:
 *
 *   .scv-match--thuis / --uit           home or away (when the own club is known)
 *   .scv-match--winst / --verlies / --gelijk
 *   [data-team="JO11-1"] [data-kant] [data-resultaat] [data-match-id]
 */
export function matchAttrs(row, kind) {
  return {
    class: [
      'scv-match',
      `scv-match--${kind}`,
      row.kant ? `scv-match--${row.kant}` : null,
      row.resultaat ? `scv-match--${row.resultaat}` : null,
    ],
    'data-match-id': row.id,
    'data-kant': row.kant || undefined,
    'data-resultaat': row.resultaat || undefined,
    'data-team': row.eigenTeam || undefined,
  };
}

/** Veld and kleedkamers worth showing (placeholders like '---' are dropped). */
export function matchDetails(row) {
  const present = (value) => value && !/^-+$/.test(String(value).trim()) && value !== 'Onbekend';
  const capitalize = (value) => (value ? String(value).charAt(0).toUpperCase() + String(value).slice(1) : value);
  return [
    { key: 'veld', label: 'Veld', value: capitalize(row.veld) },
    { key: 'kleedkamer-thuis', label: 'Kleedkamer thuis', value: row.kleedkamerthuisteam },
    { key: 'kleedkamer-uit', label: 'Kleedkamer uit', value: row.kleedkameruitteam },
  ].filter((detail) => present(detail.value));
}
