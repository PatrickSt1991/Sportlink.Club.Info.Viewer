<template>
  <nav class="button-group" aria-label="Naar de schermen">
    <router-link to="/prematch-info" custom v-slot="{ navigate }">
      <button type="button" @click="navigate">Wedstrijdinformatie</button>
    </router-link>
    <router-link to="/match-info" custom v-slot="{ navigate }">
      <button type="button" @click="navigate">Programma</button>
    </router-link>
    <router-link to="/match-results" custom v-slot="{ navigate }">
      <button type="button" @click="navigate">Uitslagen</button>
    </router-link>
    <router-link to="/next-match" custom v-slot="{ navigate }">
      <button type="button" @click="navigate">Volgende wedstrijd</button>
    </router-link>
    <a href="https://sportlinkclubinfoviewer.readthedocs.io/" target="_blank" rel="noopener" class="docs-link">Handleiding ↗</a>
  </nav>
</template>

<style scoped>
/* Margins instead of gap: the Samsung TV browser (Chromium 56) has no flexbox gap. */
.button-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  margin: -4px;
}

.button-group > * {
  margin: 4px;
}

.button-group button {
  padding: 9px 16px;
  border: none;
  border-radius: 999px;
  background: #2563eb;
  color: #ffffff;
  font-size: 0.9em;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(37, 99, 235, 0.25);
}

.button-group button:hover {
  background: #1d4ed8;
}

.docs-link {
  padding: 9px 14px;
  border-radius: 999px;
  color: #1e293b;
  font-size: 0.9em;
  font-weight: 600;
  border: 1px solid rgba(15, 23, 42, 0.15);
  background: #ffffff;
}

.docs-link:hover {
  background: #f1f5f9;
}

@media (max-width: 700px) {
  .button-group {
    justify-content: flex-start;
  }
}
</style>
