<template>
  <article class="scv-card" v-bind="matchAttrs(row, kind)">
    <h3 v-if="title" class="scv-card__title">{{ title }}</h3>
    <header class="scv-card__meta">
      <span class="scv-card__date">{{ dateLabel }}</span>
      <span v-if="row.competitiesoort && kind !== 'prematch'" class="scv-badge">{{ row.competitiesoort }}</span>
      <span v-if="row.kant" class="scv-badge scv-badge--side">{{ row.kant === 'thuis' ? 'Thuis' : 'Uit' }}</span>
    </header>

    <div class="scv-card__body">
      <div class="scv-card__team scv-card__team--home">
        <TeamLogo v-if="showLogos" :src="row.thuisteamlogo" :name="row.thuisteam" />
        <span class="scv-card__name">{{ row.thuisteam }}</span>
      </div>

      <div class="scv-card__center">
        <template v-if="kind === 'results'">
          <span class="scv-score">{{ row.uitslag || '--' }}</span>
          <span class="scv-visually-hidden">uitslag</span>
        </template>
        <template v-else>
          <span class="scv-time">{{ row.tijd || '-' }}</span>
          <span class="scv-card__center-label">aanvang</span>
        </template>
      </div>

      <div class="scv-card__team scv-card__team--away">
        <TeamLogo v-if="showLogos" :src="row.uitteamlogo" :name="row.uitteam" />
        <span class="scv-card__name">{{ row.uitteam }}</span>
      </div>
    </div>

    <footer v-if="details.length" class="scv-card__details">
      <span v-for="detail in details" :key="detail.key" class="scv-chip" :class="`scv-chip--${detail.key}`">
        <span class="scv-chip__label">{{ detail.label }}</span>
        <span class="scv-chip__value">{{ detail.value }}</span>
      </span>
    </footer>
    <slot />
  </article>
</template>

<script setup>
import { computed } from 'vue';
import TeamLogo from '@/components/TeamLogo.vue';
import { matchAttrs, matchDetails } from '@/utils/matchAttrs';

const props = defineProps({
  row: { type: Object, required: true },
  /** program | results | prematch */
  kind: { type: String, default: 'program' },
  showLogos: { type: Boolean, default: true },
  /** Optional heading, e.g. the team name on the next-match screen. */
  title: { type: String, default: '' },
});

const dateLabel = computed(() => props.row.dag || props.row.datumopgemaakt || props.row.wedstrijddatum || '');
const details = computed(() => matchDetails(props.row));
</script>
