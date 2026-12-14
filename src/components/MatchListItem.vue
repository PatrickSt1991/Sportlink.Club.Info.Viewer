<template>
  <div class="scv-list-item" v-bind="matchAttrs(row, kind)">
    <div class="scv-list-item__when">
      <span class="scv-list-item__day">{{ row.dag || row.datumopgemaakt }}</span>
      <span v-if="kind !== 'results'" class="scv-list-item__time">{{ row.tijd }}</span>
    </div>

    <div class="scv-list-item__teams">
      <span class="scv-list-item__team scv-list-item__team--home">
        <TeamLogo v-if="showLogos" :src="row.thuisteamlogo" :name="row.thuisteam" />
        <span class="scv-list-item__name">{{ row.thuisteam }}</span>
      </span>
      <span class="scv-list-item__team scv-list-item__team--away">
        <TeamLogo v-if="showLogos" :src="row.uitteamlogo" :name="row.uitteam" />
        <span class="scv-list-item__name">{{ row.uitteam }}</span>
      </span>
    </div>

    <div class="scv-list-item__end">
      <span v-if="kind === 'results'" class="scv-score">{{ row.uitslag || '--' }}</span>
      <template v-else-if="kind === 'prematch'">
        <span class="scv-list-item__rooms" title="Kleedkamer thuis / uit">{{ row.kleedkamerthuisteam }} · {{ row.kleedkameruitteam }}</span>
        <span v-if="row.veld && row.veld !== '-'" class="scv-list-item__sub">{{ row.veld }}</span>
      </template>
      <span v-else class="scv-list-item__sub">{{ row.competitiesoort }}</span>
    </div>
  </div>
</template>

<script setup>
import TeamLogo from '@/components/TeamLogo.vue';
import { matchAttrs } from '@/utils/matchAttrs';

defineProps({
  row: { type: Object, required: true },
  kind: { type: String, default: 'program' },
  showLogos: { type: Boolean, default: true },
});
</script>
