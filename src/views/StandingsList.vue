<template>
  <main role="main" class="container-fluid" id="contentBox">
    <div id="rcorners_matchinfo_fixed" class="scv-table scv-standings">
      <div v-if="loading" id="noMatchMessage">
        <h1>Stand wordt geladen...</h1>
      </div>
      <div v-else-if="error" id="noMatchMessage">
        <h1>{{ error }}</h1>
      </div>
      <template v-else-if="rows.length">
        <div class="matchEntry match-header">
          <div class="scv-sec-left" :style="posStyle">#</div>
          <div class="scv-sec-left-mid" :style="nameStyle">Team</div>
          <div v-if="cols.totalMatches" class="scv-sec-mid" :style="statStyle">M</div>
          <div v-if="cols.won" class="scv-sec-mid" :style="statStyle">W</div>
          <div v-if="cols.draw" class="scv-sec-mid" :style="statStyle">G</div>
          <div v-if="cols.lost" class="scv-sec-mid" :style="statStyle">V</div>
          <div v-if="cols.goalsFor" class="scv-goal-for scv-sec-right-mid" :style="goalStyle">+</div>
          <div v-if="cols.goalsAgainst" class="scv-goal-against scv-sec-right-mid" :style="goalStyle">-</div>
          <div v-if="cols.goalsDiff" class="scv-sec-right-mid" :style="goalStyle">+/-</div>
          <div v-if="cols.points" class="scv-sec-right" :style="ptsStyle">Pts</div>
        </div>

        <div ref="scrollEl" class="scrollingContainer" :style="{ height: containerHeight }">
          <div
            v-for="team in rows"
            :key="team.PublicTeamId || team.Position"
            class="matchEntry scv-standing-row"
            :class="{ 'scv-standing-row--own': isOwnTeam(team) }"
            :data-position="team.Position"
          >
            <div :class="cellClass('scv-sec-left', team)" :style="posStyle">{{ team.Position }}</div>
            <div :class="cellClass('scv-sec-left-mid', team)" :style="nameStyle">{{ team.TeamName }}</div>
            <div v-if="cols.totalMatches" :class="cellClass('scv-sec-mid', team)" :style="statStyle">{{ team.TotalMatches }}</div>
            <div v-if="cols.won" :class="cellClass('scv-sec-mid', team)" :style="statStyle">{{ team.Won }}</div>
            <div v-if="cols.draw" :class="cellClass('scv-sec-mid', team)" :style="statStyle">{{ team.Draw }}</div>
            <div v-if="cols.lost" :class="cellClass('scv-sec-mid', team)" :style="statStyle">{{ team.Lost }}</div>
            <div v-if="cols.goalsFor" :class="cellClass('scv-goal-for scv-sec-right-mid', team)" :style="goalStyle">{{ team.GoalsFor }}</div>
            <div v-if="cols.goalsAgainst" :class="cellClass('scv-goal-against scv-sec-right-mid', team)" :style="goalStyle">{{ team.GoalsAgainst }}</div>
            <div v-if="cols.goalsDiff" :class="cellClass('scv-sec-right-mid', team)" :style="goalStyle">{{ fmtDiff(team.GoalsDifference) }}</div>
            <div v-if="cols.points" :class="cellClass('scv-sec-right', team)" :style="ptsStyle">{{ team.TotalPoints }}</div>
          </div>
        </div>
      </template>
      <NoMatchesDisplay v-else title="Geen standen beschikbaar" message="Er zijn momenteel geen standen voor dit team." />
    </div>
  </main>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import NoMatchesDisplay from '@/components/NoMatchesDisplay.vue';
import { useAutoScroll } from '@/composables/useAutoScroll';
import { useMatchData } from '@/composables/useMatchData';
import { fetchStandings } from '@/utils/matchFetchHelpers';
import { nextScreen } from '@/utils/screenRotation';

const REFRESH_MS = 30 * 60 * 1000;

const route = useRoute();
const router = useRouter();
const scrollEl = ref(null);

const { config, rows, loading, error, reload } = useMatchData(fetchStandings, {
  isConfigured: (cfg) => !!cfg.standingPoolId,
  errorMessage: 'Fout bij laden van standen.',
});

// ── Columns ────────────────────────────────────────────────────────────────
// Colours come from the --scv-col-* variables (see style.css); widths from the settings.

const cols = computed(() => config.standingColumns);
const w = computed(() => config.standingColWidths);

const posStyle = computed(() => ({ flex: `0 0 ${w.value.pos}px`, textAlign: 'center', padding: '14px 8px', fontWeight: '700' }));
const nameStyle = { flex: 1, padding: '14px 16px' };
const statStyle = computed(() => ({ flex: `0 0 ${w.value.stat}px`, textAlign: 'center', padding: '14px 6px' }));
const goalStyle = computed(() => ({ flex: `0 0 ${w.value.goal}px`, textAlign: 'center', padding: '14px 6px' }));
const ptsStyle = computed(() => ({ flex: `0 0 ${w.value.pts}px`, textAlign: 'center', padding: '14px 8px', fontWeight: '700' }));

function isOwnTeam(team) {
  return team.LocalTeam === true || String(team.PublicTeamId) === String(config.standingTeamId);
}

const cellClass = (base, team) => (isOwnTeam(team) ? `${base} scv-own-team` : base);

const fmtDiff = (n) => (n > 0 ? `+${n}` : n);

// ── Scrolling + refresh ────────────────────────────────────────────────────

function switchScreen() {
  const next = nextScreen(route.path, config);
  if (!next) return false;
  router.push(next);
  return true;
}

const { containerHeight, recalcHeight, start } = useAutoScroll(scrollEl, {
  stepPx: () => config.scrollSpeed || 2,
  intervalMs: 50,
  fixedHeight: () => config.displayHeight,
  onCyclesComplete: switchScreen,
  onIdle: switchScreen,
});

async function restart() {
  await nextTick();
  recalcHeight();
  start();
}

watch(rows, restart);

let refreshTimer = null;
onMounted(() => {
  restart();
  refreshTimer = setInterval(reload, REFRESH_MS);
});
onUnmounted(() => clearInterval(refreshTimer));
</script>
