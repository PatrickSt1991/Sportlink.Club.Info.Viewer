import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useConfigStore } from '@/stores/configStore';
import { filterByTeams } from '@/utils/teams';

/** The config fields that influence which data a screen shows. */
export const dataKey = (config) =>
  JSON.stringify([
    config.connectionType,
    config.clientId,
    config.clubIdentifer,
    config.clubId,
    config.gameType?.label ?? null,
    config.sportLocatie,
    config.programmaDagen,
    config.uitslagDagen,
    config.standingPoolId,
    config.teamFilter,
  ]);

/**
 * Shared loading/error/redirect logic for the display screens.
 *
 * @param {(config) => Promise<Array>} load   returns the rows for the screen
 * @param {{ isConfigured?: (config) => boolean, errorMessage?: string, teamFilter?: boolean }} options
 *        teamFilter: keep only matches of the teams in config.teamFilter
 */
export function useMatchData(load, { isConfigured, errorMessage = 'Error tijdens het laden...', teamFilter = false } = {}) {
  const store = useConfigStore();
  const router = useRouter();
  const { config } = store;

  const rows = ref([]);
  const loading = ref(false);
  const error = ref(null);

  async function reload() {
    loading.value = true;
    error.value = null;
    try {
      const loaded = await load(config);
      rows.value = teamFilter ? filterByTeams(loaded, config.teamFilter) : loaded;
    } catch (err) {
      error.value = errorMessage;
      console.error('Error loading screen data:', err);
    } finally {
      loading.value = false;
    }
  }

  watch(
    () => dataKey(config),
    () => {
      if (!store.hasClubIdentifier || (isConfigured && !isConfigured(config))) {
        router.push('/settings');
      } else {
        reload();
      }
    },
    { immediate: true }
  );

  return { config, rows, loading, error, reload };
}
