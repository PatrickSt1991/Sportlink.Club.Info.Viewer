import { computed, onMounted, onUnmounted, ref } from 'vue';
import { buildThemeVars, normalizeTheme, resolveLayout, resolveScheme } from '@/theme/themes';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Tracks the OS colour scheme, for themeMode 'auto'. Older TVs simply report light. */
export function useSystemDark() {
  const media = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(DARK_QUERY) : null;
  const dark = ref(!!(media && media.matches));
  const update = (event) => {
    dark.value = !!event.matches;
  };

  // addListener: Chromium 56 has no MediaQueryList.addEventListener.
  onMounted(() => {
    if (!media) return;
    if (media.addEventListener) media.addEventListener('change', update);
    else if (media.addListener) media.addListener(update);
  });
  onUnmounted(() => {
    if (!media) return;
    if (media.removeEventListener) media.removeEventListener('change', update);
    else if (media.removeListener) media.removeListener(update);
  });
  return dark;
}

/** Theme, scheme, layout and inline variables for the reactive config. */
export function useTheme(config) {
  const systemDark = useSystemDark();

  const theme = computed(() => normalizeTheme(config.theme));
  const scheme = computed(() => resolveScheme(config, systemDark.value));
  const layout = computed(() => resolveLayout(config));
  const vars = computed(() => buildThemeVars(config));

  return { theme, scheme, layout, vars, systemDark };
}
