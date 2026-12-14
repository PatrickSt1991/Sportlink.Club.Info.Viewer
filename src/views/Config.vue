<template>
  <div class="settings-page">
    <component
      :is="popupComponent"
      :visible="showClubSelectPopup"
      :clubs="clubs"
      @close="showClubSelectPopup = false"
      @save="handleClubSelected"
    />

    <header class="settings-header">
      <div class="settings-heading">
        <h1>Instellingen</h1>
        <p>Sportlink Club Viewer · v{{ APP_VERSION }}</p>
      </div>
      <NavigationButtons />
    </header>

    <div class="settings-grid">
      <ConfigSettings class="settings-card" :cors-status="corsStatus" />
      <StandingsSettings class="settings-card" />
      <SponsorManager
        class="settings-card"
        :sponsor-images="sponsorStore.userImages"
        @add-sponsor="sponsorStore.add"
        @remove-sponsor="sponsorStore.remove"
      />
      <StyleCustomization class="settings-card settings-card--wide" />
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useConfigStore } from '@/stores/configStore';
import { useSponsorStore } from '@/stores/sponsorStore';
import { applyBackground } from '@/utils/background';
import { IS_TIZEN } from '@/utils/platform';
import { APP_VERSION } from '@/config';

import { useSportlinkAuth } from '@/composables/useSportlinkAuth';
import { useClubData } from '@/composables/useClubData';
import { useConfigWatchers } from '@/composables/useConfigWatchers';

import ConfigSettings from '@/components/ConfigSettings.vue';
import StyleCustomization from '@/components/StyleCustomization.vue';
import SponsorManager from '@/components/SponsorManager.vue';
import NavigationButtons from '@/components/NavigationButtons.vue';
import ClubSelectPopup from '@/components/ClubSelectPopup.vue';
import ClubSelectPopupTv from '@/components/ClubSelectPopupTv.vue';
import StandingsSettings from '@/components/StandingsSettings.vue';

const popupComponent = IS_TIZEN ? ClubSelectPopupTv : ClubSelectPopup;

const store = useConfigStore();
const { config } = store;
const sponsorStore = useSponsorStore();
const showClubSelectPopup = ref(false);

const sportlinkAuth = useSportlinkAuth();
const clubData = useClubData(config);
const { clubs, corsStatus, fetchCorsStatus } = clubData;
const { setupWatchers, cleanup } = useConfigWatchers(config, { sportlinkAuth, clubData, showClubSelectPopup });

function handleClubSelected(club) {
  config.clubName = club.ClubName;
  config.sportLocatie = club.City;

  if (config.connectionType === 'Nevobo Proxy') {
    config.clubIdentifer = club.ClubId;
  } else if (config.connectionType === 'Sportlink Proxy') {
    config.clubId = club.ClubId;
  }

  showClubSelectPopup.value = false;
}

watch(
  () => [config.selectedBackground, config.customBackgroundUrl],
  () => applyBackground(config)
);

onMounted(async () => {
  sponsorStore.load();
  applyBackground(config);

  if (config.connectionType !== 'Sportlink API') {
    await fetchCorsStatus();
  }

  setupWatchers();
});

onUnmounted(() => {
  cleanup();
  store.flush();
});
</script>

<style scoped>
/* Full-bleed neutral backdrop: settings are a form to read, not a screen to show.
   Flexbox with margins (no gap/grid) so the Samsung TV browser lays it out too. */
.settings-page {
  box-sizing: border-box;
  position: relative;
  width: 100vw;
  min-height: 100vh;
  margin-left: calc(50% - 50vw);
  margin-top: calc(-1 * var(--scv-gap, 0px));
  margin-bottom: calc(-1 * var(--scv-gap, 0px));
  padding: 24px 24px 40px;
  background: #eef2f7;
  color: #0f172a;
  text-align: left;
}

.settings-header,
.settings-grid {
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
}

.settings-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.settings-header {
  padding: 0 10px;
}

.settings-heading {
  margin-right: 24px;
}

.settings-heading h1 {
  margin: 0;
  font-size: 1.6em;
  font-weight: 800;
  line-height: 1.2;
}

.settings-heading p {
  margin: 2px 0 0;
  font-size: 0.85em;
  color: #64748b;
}

.settings-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
}

.settings-grid > .settings-card {
  flex: 1 1 360px;
  width: auto;
  margin: 10px;
}

.settings-grid > .settings-card--wide {
  flex-basis: 100%;
}

/* Let form fields shrink inside narrow cards instead of pushing them off-screen. */
.settings-grid :deep(input:not([type="checkbox"]):not([type="color"])),
.settings-grid :deep(select) {
  min-width: 0;
  max-width: 100%;
}

@media (max-width: 700px) {
  .settings-page {
    padding: 16px 8px 32px;
  }

  .settings-grid > .settings-card {
    flex-basis: 100%;
    min-width: 0;
    margin: 8px 0;
    padding: 18px 14px;
  }

  .settings-grid :deep(.leftLabel) {
    width: 110px;
  }
}
</style>
