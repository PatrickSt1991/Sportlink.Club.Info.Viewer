/**
 * Automatic screen switching: programma → (volgende wedstrijd) → uitslagen → (standen) → programma …
 * The pre-match screen is a "live" screen and is not part of the rotation, but
 * switching away from it lands on the programma screen.
 */
export const ROTATION = ['/match-info', '/next-match', '/match-results', '/standings'];

export function rotationScreens(config) {
  return ROTATION.filter((path) => {
    if (path === '/standings') return !!config?.standingPoolId;
    if (path === '/next-match') return !!config?.nextMatchInRotation;
    return true;
  });
}

/** Next route in the rotation, or `null` when switching is disabled or pointless. */
export function nextScreen(currentPath, config) {
  if (!config?.enableScreenSwitch) return null;
  const screens = rotationScreens(config);
  const index = screens.indexOf(currentPath);
  const next = index === -1 ? screens[0] : screens[(index + 1) % screens.length];
  return next && next !== currentPath ? next : null;
}
