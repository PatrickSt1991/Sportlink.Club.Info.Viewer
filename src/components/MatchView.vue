<template>
  <main
    role="main"
    class="container-fluid scv-matches"
    :class="[`scv-matches--${kind}`, `scv-matches--${layout}`]"
    :id="isTable ? 'contentBox' : undefined"
  >
    <div :id="isTable ? 'rcorners_matchinfo_fixed' : undefined" :class="{ 'scv-table': isTable }">
      <div v-if="isTable" class="matchEntry match-header">
        <template v-for="col in visibleColumns" :key="col.key">
          <div v-if="col.type === 'logo'" class="clublogo-wrap" :class="[logoClass(col), sectionClass(col)]"></div>
          <div v-else class="matchCol" :class="[col.cssClass, `col-${col.key}`, sectionClass(col)]" :style="colStyle(col)">{{ col.header }}</div>
        </template>
      </div>

      <div v-if="loading" id="noMatchMessage" class="scv-message" role="status">
        <h1>{{ loadingText }}</h1>
      </div>

      <div v-else-if="error" id="noMatchMessage" class="scv-message" role="alert">
        <h1>{{ error }}</h1>
      </div>

      <NoMatchesDisplay v-else-if="rows.length === 0" :title="emptyTitle" :message="emptyMessage" />

      <div v-else ref="scrollEl" class="scrollingContainer" :style="{ height: containerHeight }">
        <transition-group v-if="isTable" name="fade" tag="div">
          <div v-for="row in rows" :key="row.id" class="matchEntry" v-bind="matchAttrs(row, kind)">
            <template v-for="col in visibleColumns" :key="col.key">
              <div v-if="col.type === 'logo'" class="clublogo-wrap" :class="[logoClass(col), sectionClass(col)]">
                <TeamLogo :src="row[col.field]" :name="row[col.nameField]" placeholder="image" />
              </div>
              <div v-else class="matchCol" :class="[col.cssClass, `col-${col.key}`, sectionClass(col)]" :style="colStyle(col)">
                {{ col.format ? col.format(row) : row[col.field] }}
              </div>
            </template>
          </div>
        </transition-group>

        <transition-group v-else-if="layout === 'cards'" name="fade" tag="div" class="scv-card-grid">
          <MatchCard v-for="row in rows" :key="row.id" :row="row" :kind="kind" :show-logos="showLogos" />
        </transition-group>

        <transition-group v-else name="fade" tag="div" class="scv-list">
          <MatchListItem v-for="row in rows" :key="row.id" :row="row" :kind="kind" :show-logos="showLogos" />
        </transition-group>
      </div>
    </div>
  </main>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import MatchCard from '@/components/MatchCard.vue';
import MatchListItem from '@/components/MatchListItem.vue';
import NoMatchesDisplay from '@/components/NoMatchesDisplay.vue';
import TeamLogo from '@/components/TeamLogo.vue';
import { useAutoScroll } from '@/composables/useAutoScroll';
import { useConfigStore } from '@/stores/configStore';
import { resolveLayout } from '@/theme/themes';
import { matchAttrs } from '@/utils/matchAttrs';
import { nextScreen } from '@/utils/screenRotation';
import { DEFAULT_FLEX, SECTION_CLASS } from './matchColumns';

const props = defineProps({
  /** program | results | prematch */
  kind: { type: String, default: 'program' },
  columns: { type: Array, required: true },
  rows: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  error: { type: String, default: null },
  loadingText: { type: String, default: 'Laden...' },
  emptyTitle: { type: String, default: 'Geen wedstrijden' },
  emptyMessage: { type: String, default: '' },
  /** Settings preview: natural height, no scrolling, no screen switching. */
  preview: { type: Boolean, default: false },
});

const { config } = useConfigStore();
const route = useRoute();
const router = useRouter();
const scrollEl = ref(null);

const layout = computed(() => resolveLayout(config));
const isTable = computed(() => layout.value === 'table');
const showLogos = computed(() => config.showLogos !== false);

const visibleColumns = computed(() =>
  props.columns.filter((col) => {
    if (col.type === 'logo') return showLogos.value;
    return col.alwaysVisible || config.columnVisible?.[col.section] !== false;
  })
);

const logoClass = (col) => (col.field === 'thuisteamlogo' ? 'clublogo-wrap--home' : 'clublogo-wrap--away');
const sectionClass = (col) => SECTION_CLASS[col.colorSection ?? col.section];

function colStyle(col) {
  return { flex: config.columnWidths?.[col.section] ?? col.flex ?? DEFAULT_FLEX[col.section] };
}

function switchScreen() {
  const next = nextScreen(route.path, config);
  if (!next) return false;
  router.push(next);
  return true;
}

// Every layout fills the screen and scrolls, so the rotation works the same
// for tables, cards and lists.
const { containerHeight, recalcHeight, start, stop } = useAutoScroll(scrollEl, {
  fillViewport: () => !props.preview,
  onCyclesComplete: switchScreen,
  onIdle: switchScreen,
});

async function restart() {
  await nextTick();
  recalcHeight();
  if (props.preview) stop();
  else start();
}

watch(() => props.rows, restart);
watch(layout, restart);
onMounted(restart);
</script>
