<template>
  <section class="styling-container">
    <h2>Stijl</h2>

    <div class="style-layout">
      <!-- Settings -->
      <div class="style-controls">
        <p class="section-label">Thema</p>

        <div class="form-group">
          <label for="scv-theme" class="field-label">Stijl</label>
          <select id="scv-theme" v-model="config.theme" class="field-input">
            <option v-for="(preset, key) in THEMES" :key="key" :value="key">{{ preset.label }}</option>
          </select>
        </div>
        <p class="hint">{{ THEME_HINTS[themeKey] }}</p>

        <div class="form-group">
          <label for="scv-mode" class="field-label">Licht of donker</label>
          <select id="scv-mode" v-model="config.themeMode" class="field-input" :disabled="themeKey === 'dark'">
            <option value="light">Licht</option>
            <option value="dark">Donker</option>
            <option value="auto">Automatisch</option>
          </select>
        </div>

        <div class="form-group">
          <label class="field-label">Primaire kleur</label>
          <div class="color-input-wrapper">
            <input type="color" :value="config.primaryColor" aria-label="Primaire kleur" @input="updateColor('primaryColor', $event.target.value)">
            <input type="text" v-model="config.primaryColor" placeholder="#RRGGBB" aria-label="Primaire kleur (hex)" @blur="validateColor('primaryColor', DEFAULT_PRIMARY)">
          </div>
        </div>
        <div class="form-group">
          <label class="field-label">Accentkleur</label>
          <div class="color-input-wrapper">
            <input type="color" :value="config.accentColor" aria-label="Accentkleur" @input="updateColor('accentColor', $event.target.value)">
            <input type="text" v-model="config.accentColor" placeholder="#RRGGBB" aria-label="Accentkleur (hex)" @blur="validateColor('accentColor', DEFAULT_ACCENT)">
          </div>
        </div>
        <p class="hint">De tekstkleur op je clubkleuren wordt automatisch gekozen, zodat alles goed leesbaar blijft.</p>

        <div class="form-group">
          <label for="scv-font" class="field-label">Lettertype</label>
          <select id="scv-font" v-model="config.fontFamily" class="field-input">
            <option v-for="(label, key) in FONT_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
        </div>

        <div class="form-group">
          <label for="scv-radius" class="field-label">Hoekafronding</label>
          <input id="scv-radius" type="number" v-model="config.borderRadius" min="0" max="32" placeholder="stijl" class="small-number">
          <span class="unit">px</span>
        </div>

        <div class="form-group">
          <label for="scv-layout" class="field-label">Weergave</label>
          <select id="scv-layout" v-model="config.layout" class="field-input">
            <option value="">Volgt de stijl</option>
            <option value="table">Tabel</option>
            <option value="cards">Kaarten</option>
            <option value="list">Lijst</option>
          </select>
        </div>

        <div class="form-group">
          <label for="scv-logos" class="field-label">Logo's tonen</label>
          <input id="scv-logos" type="checkbox" v-model="config.showLogos" class="vis-check">
        </div>

        <!-- Classic columns -->
        <template v-if="themeKey === 'classic'">
          <p class="section-label section-label--spaced">Kolommen</p>
          <table class="columns-table">
            <thead>
              <tr>
                <th scope="col">Kolom</th>
                <th scope="col">Achtergrond</th>
                <th scope="col">Tekst</th>
                <th scope="col">Breedte</th>
                <th scope="col">Tonen</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(sec, key) in SECTIONS" :key="key">
                <th scope="row">
                  <span class="column-swatch" :style="{ background: config[sec.bg], color: config[sec.text] }">Aa</span>
                  {{ sec.label }}
                </th>
                <td>
                  <input type="color" :value="config[sec.bg]" :aria-label="`${sec.label}: achtergrond`" @input="updateColor(sec.bg, $event.target.value)">
                </td>
                <td>
                  <input type="color" :value="config[sec.text]" :aria-label="`${sec.label}: tekst`" @input="updateColor(sec.text, $event.target.value)">
                </td>
                <td>
                  <input type="number" v-model.number="config.columnWidths[key]" min="1" max="20" class="small-number" :aria-label="`${sec.label}: breedte`">
                </td>
                <td>
                  <input type="checkbox" v-model="config.columnVisible[key]" class="vis-check" :aria-label="`${sec.label}: tonen`">
                </td>
              </tr>
            </tbody>
          </table>
        </template>
        <p v-else class="hint hint--spaced">De kolomkleuren horen bij Klassiek. Deze stijl kleurt alles met je clubkleuren.</p>
      </div>

      <!-- Live preview: the real screen at TV width, scaled to fit -->
      <div class="style-preview">
        <div class="preview-head">
          <span class="section-label">Live voorbeeld</span>
          <select v-model="previewKind" class="field-input preview-select" aria-label="Voorbeeldscherm">
            <option value="program">Programma</option>
            <option value="results">Uitslagen</option>
            <option value="prematch">Wedstrijdinformatie</option>
          </select>
        </div>
        <div ref="frameEl" class="theme-preview" :style="{ height: frameHeight ? `${frameHeight}px` : 'auto', background: previewBackground }">
          <div
            ref="stageEl"
            class="preview-stage"
            :class="{ 'preview-stage--padded': themeKey !== 'classic' }"
            :style="{ width: `${STAGE_WIDTH}px`, transform: `scale(${scale})` }"
          >
            <p class="scv-topbar">{{ previewTitle }}</p>
            <MatchView
              :kind="previewKind"
              :columns="PREVIEW_COLUMNS[previewKind]"
              :rows="previewRows"
              preview
            />
          </div>
        </div>
        <p class="hint hint--spaced">Voorbeeldgegevens, op de breedte van een TV-scherm.</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import MatchView from '@/components/MatchView.vue';
import { PREMATCH_COLUMNS, PROGRAM_COLUMNS, RESULT_COLUMNS } from '@/components/matchColumns';
import { useSystemDark } from '@/composables/useTheme';
import { DEMO_ROWS } from '@/preview/demoData';
import { useConfigStore } from '@/stores/configStore';
import { DEFAULT_ACCENT, DEFAULT_PRIMARY, THEMES, normalizeTheme, resolveLayout, resolveScheme } from '@/theme/themes';
import { CANVAS, backgroundUrlFor } from '@/utils/background';

const THEME_HINTS = {
  classic: 'De vertrouwde tabel op je achtergrondafbeelding, met de kolomkleuren hieronder.',
  modern: 'Kaarten met afgeronde hoeken, logo\'s en je clubkleuren.',
  compact: 'Een rustige lijst waarin veel wedstrijden tegelijk passen.',
  dark: 'Kaarten op een donkere achtergrond.',
};

const FONT_LABELS = {
  default: 'Standaard',
  serif: 'Schreef',
  rounded: 'Afgerond',
  condensed: 'Smal',
};

const SECTIONS = {
  left:     { label: 'Links',         bg: 'leftBoxColor',     text: 'leftBoxText',     bgDefault: '#b40808', textDefault: '#ffffff' },
  leftMid:  { label: 'Links-midden',  bg: 'leftMidBoxColor',  text: 'leftMidBoxText',  bgDefault: '#000000', textDefault: '#ffffff' },
  mid:      { label: 'Midden',        bg: 'midBoxColor',      text: 'midBoxText',      bgDefault: '#de0b0b', textDefault: '#ffffff' },
  rightMid: { label: 'Rechts-midden', bg: 'rightMidBoxColor', text: 'rightMidBoxText', bgDefault: '#000000', textDefault: '#ffffff' },
  right:    { label: 'Rechts',        bg: 'rightBoxColor',    text: 'rightBoxText',    bgDefault: '#b40808', textDefault: '#ffffff' },
};

const PREVIEW_COLUMNS = { program: PROGRAM_COLUMNS, results: RESULT_COLUMNS, prematch: PREMATCH_COLUMNS };

/** The preview renders at this width (a TV in the app's 1600px frame) and is scaled down. */
const STAGE_WIDTH = 1280;

const { config } = useConfigStore();
const systemDark = useSystemDark();
const themeKey = computed(() => normalizeTheme(config.theme));

const previewKind = ref('program');
const previewRows = computed(() => DEMO_ROWS[previewKind.value]().slice(0, 3));

const previewTitle = computed(() => {
  if (previewKind.value === 'results') return `Wedstrijduitslagen afgelopen ${config.uitslagDagen ?? ''} dagen`;
  if (previewKind.value === 'prematch') return 'Wedstrijd Informatie';
  return `Wedstrijd programma aankomende ${config.programmaDagen ?? ''} dagen`;
});

const previewBackground = computed(() => {
  if (themeKey.value !== 'classic') return CANVAS[resolveScheme(config, systemDark.value)];
  const url = backgroundUrlFor(config);
  return `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(${url}) center / cover no-repeat`;
});

// ── Scaling ─────────────────────────────────────────────────────────────────
const frameEl = ref(null);
const stageEl = ref(null);
const scale = ref(1);
const frameHeight = ref(0);

function measure() {
  const frame = frameEl.value;
  const stage = stageEl.value;
  if (!frame || !stage || !frame.clientWidth) return;
  scale.value = Math.min(1, frame.clientWidth / STAGE_WIDTH);
  frameHeight.value = Math.ceil(stage.offsetHeight * scale.value);
}

async function remeasure() {
  await nextTick();
  measure();
}

// Anything that changes the preview's height.
watch(
  () => [
    previewKind.value,
    themeKey.value,
    resolveLayout(config),
    config.fontFamily,
    config.borderRadius,
    config.showLogos,
    JSON.stringify(config.columnVisible),
  ],
  remeasure
);

let observer = null;
onMounted(() => {
  remeasure();
  // ResizeObserver is missing on the Samsung TV browser; fall back to window resizes.
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(measure);
    observer.observe(frameEl.value);
  } else {
    window.addEventListener('resize', measure);
  }
});
onUnmounted(() => {
  if (observer) observer.disconnect();
  window.removeEventListener('resize', measure);
});

// ── Colours ─────────────────────────────────────────────────────────────────
function updateColor(field, value) {
  config[field] = value.toUpperCase();
}

function validateColor(field, fallback) {
  if (!/^#[0-9A-F]{6}$/i.test(config[field] ?? '')) {
    config[field] = fallback;
  }
}
</script>

<style scoped>
/* Margins instead of gap: the Samsung TV browser (Chromium 56) has no flexbox gap. */
.styling-container {
  box-sizing: border-box;
  padding: 24px;
  width: 100%;
  background: #ffffff;
  color: #1e293b;
  text-align: left;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05), 0 6px 20px rgba(15, 23, 42, 0.08);
}

h2 {
  margin: 0 0 20px;
  font-size: 1.2em;
  font-weight: 700;
  color: #0f172a;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.style-layout {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  margin: 0 -16px;
}

.style-controls {
  flex: 1 1 340px;
  max-width: 480px;
  margin: 0 16px 16px;
}

.style-preview {
  flex: 2 1 520px;
  min-width: 0;
  margin: 0 16px 16px;
  position: -webkit-sticky;
  position: sticky;
  top: 16px;
}

.section-label {
  margin: 0 0 10px;
  font-size: 0.78em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
}

.section-label--spaced {
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.07);
}

.form-group {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.field-label {
  flex: 0 0 140px;
  font-weight: 600;
  font-size: 0.88em;
  color: #475569;
}

.field-input {
  flex: 1;
  min-width: 0;
  padding: 8px 10px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9em;
  font-family: inherit;
  background: #f8fafc;
  color: #0f172a;
}

.field-input:focus,
.small-number:focus,
.color-input-wrapper input[type="text"]:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  background: #ffffff;
}

.field-input:disabled {
  opacity: 0.6;
}

.hint {
  margin: -4px 0 14px 140px;
  font-size: 0.8em;
  line-height: 1.45;
  color: #64748b;
}

.hint--spaced {
  margin: 10px 0 0;
}

.unit {
  margin-left: 8px;
  font-size: 0.85em;
  color: #475569;
}

.small-number {
  width: 64px;
  padding: 6px 8px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9em;
  font-family: inherit;
  background: #f8fafc;
  color: #0f172a;
  text-align: center;
}

.vis-check {
  width: 18px;
  height: 18px;
  accent-color: #2563eb;
  cursor: pointer;
}

.color-input-wrapper {
  display: flex;
  align-items: center;
}

.color-input-wrapper input[type="text"] {
  width: 90px;
  margin-left: 8px;
  padding: 7px 8px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.85em;
  font-family: 'Courier New', monospace;
  text-transform: uppercase;
  background: #f8fafc;
  color: #0f172a;
}

input[type="color"] {
  width: 38px;
  height: 34px;
  padding: 2px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
}

/* Classic column settings */
.columns-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88em;
}

.columns-table th,
.columns-table td {
  padding: 6px 4px;
  text-align: left;
  vertical-align: middle;
}

.columns-table thead th {
  font-size: 0.85em;
  font-weight: 600;
  color: #64748b;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.columns-table tbody th {
  font-weight: 600;
  color: #334155;
  white-space: nowrap;
}

.columns-table tbody tr + tr th,
.columns-table tbody tr + tr td {
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.column-swatch {
  display: inline-block;
  width: 28px;
  margin-right: 6px;
  padding: 2px 0;
  border-radius: 4px;
  font-size: 0.8em;
  font-weight: 700;
  text-align: center;
}

/* Preview */
.preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.preview-head .section-label {
  margin: 0;
}

.preview-select {
  flex: 0 0 auto;
}

.theme-preview {
  position: relative;
  overflow: hidden;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.04);
}

.preview-stage {
  box-sizing: border-box;
  transform-origin: 0 0;
  pointer-events: none;
}

.preview-stage--padded {
  padding: var(--scv-gap);
}

@media (max-width: 700px) {
  .field-label {
    flex-basis: 120px;
  }

  .hint {
    margin-left: 0;
  }
}
</style>
