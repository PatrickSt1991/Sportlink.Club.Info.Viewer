<template>
  <div
    id="app"
    class="scv-root"
    :class="[`scv-theme--${theme}`, `scv-scheme--${scheme}`, `scv-layout--${layout}`]"
    :data-scv-theme="theme"
    :data-scv-scheme="scheme"
    :data-scv-layout="layout"
    :data-scv-screen="route.name || undefined"
    :style="vars"
  >
    <p v-if="pageTitle" id="topbar" class="scv-topbar">{{ pageTitle }}</p>
    <router-view />
    <SponsorBar />
  </div>
</template>

<script setup>
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import SponsorBar from './components/SponsorBar.vue';
import { useConfigStore } from '@/stores/configStore';
import { useTheme } from '@/composables/useTheme';
import { applyBackground } from '@/utils/background';

const route = useRoute();
const { config } = useConfigStore();
const { theme, scheme, layout, vars, systemDark } = useTheme(config);

// Background image (classic) or plain canvas (other styles), kept in step with the theme.
watch(
  [theme, scheme, () => route.name],
  () => applyBackground(config, systemDark.value, { settings: route.name === 'Settings' }),
  { immediate: true }
);

const pageTitle = computed(() => {
  switch (route.name) {
    case 'PreMatchInfo': return 'Wedstrijd Informatie';
    case 'MatchInfo':    return `Wedstrijd programma aankomende ${config.programmaDagen ?? ''} dagen`;
    case 'MatchResults': return `Wedstrijduitslagen afgelopen ${config.uitslagDagen ?? ''} dagen`;
    case 'NextMatch':    return 'Volgende wedstrijd';
    default:             return null;
  }
});
</script>
