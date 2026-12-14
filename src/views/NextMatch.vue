<template>
  <section class="scv-next-match scv-matches scv-matches--cards" aria-label="Volgende wedstrijd">
    <div v-if="loading" id="noMatchMessage" class="scv-message" role="status"><h1>Volgende wedstrijd wordt geladen...</h1></div>
    <div v-else-if="error" id="noMatchMessage" class="scv-message" role="alert"><h1>{{ error }}</h1></div>
    <NoMatchesDisplay
      v-else-if="cards.length === 0"
      title="Geen komende wedstrijden"
      :message="`Er staan de komende ${NEXT_MATCH_DAYS} dagen geen wedstrijden gepland.`"
    />
    <div v-else ref="scrollEl" class="scrollingContainer" :style="{ height: containerHeight }">
      <div class="scv-card-grid scv-next-match__grid">
        <MatchCard
          v-for="card in cards"
          :key="card.team + ':' + card.row.id"
          :row="card.row"
          kind="program"
          :title="card.team"
          :show-logos="config.showLogos !== false"
          :data-next-team="card.team"
        >
          <p v-if="config.nextMatchText" class="scv-card__note">{{ config.nextMatchText }}</p>
        </MatchCard>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import MatchCard from '@/components/MatchCard.vue';
import NoMatchesDisplay from '@/components/NoMatchesDisplay.vue';
import { useAutoScroll } from '@/composables/useAutoScroll';
import { useMatchData } from '@/composables/useMatchData';
import { NEXT_MATCH_DAYS, fetchMatches } from '@/utils/matchFetchHelpers';
import { nextScreen } from '@/utils/screenRotation';
import { nextMatchPerTeam, parseTeamList, teamMatches } from '@/utils/teams';

const REFRESH_MS = 15 * 60 * 1000;

const route = useRoute();
const router = useRouter();
const scrollEl = ref(null);

const { config, rows, loading, error, reload } = useMatchData((cfg) => fetchMatches('info', cfg, { days: NEXT_MATCH_DAYS }), {
  errorMessage: 'Fout bij het laden van de volgende wedstrijd.',
  teamFilter: true,
});

const cards = computed(() => {
  const filters = parseTeamList(config.teamFilter);
  const list = nextMatchPerTeam(rows.value);
  // A match against another own team must not add a card for a team outside the filter.
  return filters.length ? list.filter((card) => filters.some((filter) => teamMatches(card.team, filter))) : list;
});

function switchScreen() {
  const next = nextScreen(route.path, config);
  if (!next) return false;
  router.push(next);
  return true;
}

const { containerHeight, recalcHeight, start } = useAutoScroll(scrollEl, {
  onCyclesComplete: switchScreen,
  onIdle: switchScreen,
});

async function restart() {
  await nextTick();
  recalcHeight();
  start();
}

watch(cards, restart);

let refreshTimer = null;
onMounted(() => {
  restart();
  refreshTimer = setInterval(reload, REFRESH_MS);
});
onUnmounted(() => clearInterval(refreshTimer));
</script>
