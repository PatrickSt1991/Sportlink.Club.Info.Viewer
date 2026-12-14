<template>
  <div class="styling-container" id="configTop">
    <h2>Stijl</h2>

    <!-- Theme -->
    <p class="section-label">Thema</p>
    <div class="form-group">
      <label for="scv-theme">Stijl:</label>
      <select id="scv-theme" v-model="config.theme" class="theme-select">
        <option v-for="(preset, key) in THEMES" :key="key" :value="key">{{ preset.label }}</option>
      </select>
    </div>
    <p class="hint">{{ THEME_HINTS[themeKey] }}</p>

    <div class="form-group">
      <label for="scv-mode">Licht of donker:</label>
      <select id="scv-mode" v-model="config.themeMode" class="theme-select" :disabled="themeKey === 'dark'">
        <option value="light">Licht</option>
        <option value="dark">Donker</option>
        <option value="auto">Automatisch</option>
      </select>
    </div>

    <div class="form-group">
      <label>Primaire kleur:</label>
      <div class="color-input-wrapper">
        <input type="color" :value="config.primaryColor" aria-label="Primaire kleur" @input="updateColor('primaryColor', $event.target.value)">
        <input type="text" v-model="config.primaryColor" placeholder="#RRGGBB" @blur="validateColor('primaryColor', DEFAULT_PRIMARY)">
      </div>
    </div>
    <div class="form-group">
      <label>Accentkleur:</label>
      <div class="color-input-wrapper">
        <input type="color" :value="config.accentColor" aria-label="Accentkleur" @input="updateColor('accentColor', $event.target.value)">
        <input type="text" v-model="config.accentColor" placeholder="#RRGGBB" @blur="validateColor('accentColor', DEFAULT_ACCENT)">
      </div>
    </div>
    <p class="hint">De tekstkleur op je clubkleuren wordt automatisch gekozen, zodat alles goed leesbaar blijft.</p>

    <div class="form-group">
      <label for="scv-font">Lettertype:</label>
      <select id="scv-font" v-model="config.fontFamily" class="theme-select">
        <option v-for="(label, key) in FONT_LABELS" :key="key" :value="key">{{ label }}</option>
      </select>
    </div>

    <div class="form-group layout-row">
      <label for="scv-radius" class="vis-label">Hoekafronding:</label>
      <input id="scv-radius" type="number" v-model="config.borderRadius" min="0" max="32" placeholder="stijl" class="small-number">
      <span class="unit">px</span>
    </div>

    <div class="form-group">
      <label for="scv-layout">Weergave:</label>
      <select id="scv-layout" v-model="config.layout" class="theme-select">
        <option value="">Volgt de stijl</option>
        <option value="table">Tabel</option>
        <option value="cards">Kaarten</option>
        <option value="list">Lijst</option>
      </select>
    </div>

    <div class="preview-head">
      <span class="section-label">Live voorbeeld</span>
      <select v-model="previewKind" class="theme-select preview-select" aria-label="Voorbeeldscherm">
        <option value="program">Programma</option>
        <option value="results">Uitslagen</option>
        <option value="prematch">Informatie</option>
      </select>
    </div>
    <div class="theme-preview">
      <MatchView
        :kind="previewKind"
        :columns="PREVIEW_COLUMNS[previewKind]"
        :rows="previewRows"
        preview
      />
    </div>
    <p class="hint">Voorbeeldgegevens. De achtergrondafbeelding hoort bij Klassiek; de andere stijlen hebben een effen achtergrond.</p>

    <!-- Classic columns -->
    <hr/>
    <p class="section-label">Kolommen (Klassiek)</p>
    <div class="matchEntry">
      <div v-if="config.columnVisible?.left !== false"
           :style="{ background: config.leftBoxColor, color: config.leftBoxText, flex: config.columnWidths?.left ?? 2 }">Links</div>
      <div v-if="config.columnVisible?.leftMid !== false"
           :style="{ background: config.leftMidBoxColor, color: config.leftMidBoxText, flex: config.columnWidths?.leftMid ?? 9 }">Links-Midden</div>
      <div v-if="config.columnVisible?.mid !== false"
           :style="{ background: config.midBoxColor, color: config.midBoxText, flex: config.columnWidths?.mid ?? 4 }">Midden</div>
      <div v-if="config.columnVisible?.rightMid !== false"
           :style="{ background: config.rightMidBoxColor, color: config.rightMidBoxText, flex: config.columnWidths?.rightMid ?? 9 }">Midden-Rechts</div>
      <div v-if="config.columnVisible?.right !== false"
           :style="{ background: config.rightBoxColor, color: config.rightBoxText, flex: config.columnWidths?.right ?? 3 }">Rechts</div>
    </div>

    <!-- Logo's -->
    <hr/>
    <p class="section-label">Overig</p>
    <div class="form-group">
      <label class="vis-label">Logo's tonen:</label>
      <input type="checkbox" v-model="config.showLogos" class="vis-check">
    </div>

    <template v-for="(sec, key) in SECTIONS" :key="key">
      <hr/>
      <p class="section-label">{{ sec.label }}</p>
      <div class="form-group">
        <label>Kolom:</label>
        <div class="color-input-wrapper">
          <input type="color" :value="config[sec.bg]" @input="updateColor(sec.bg, $event.target.value)">
          <input type="text" v-model="config[sec.bg]" placeholder="#RRGGBB" @blur="validateColor(sec.bg, sec.bgDefault)">
        </div>
        <label>Tekst:</label>
        <div class="color-input-wrapper">
          <input type="color" :value="config[sec.text]" @input="updateColor(sec.text, $event.target.value)">
          <input type="text" v-model="config[sec.text]" placeholder="#RRGGBB" @blur="validateColor(sec.text, sec.textDefault)">
        </div>
      </div>
      <div class="form-group layout-row">
        <label class="vis-label">Breedte:</label>
        <input type="number" v-model.number="config.columnWidths[key]" min="1" max="20" class="small-number">
        <label class="vis-label" style="margin-left:14px;">Zichtbaar:</label>
        <input type="checkbox" v-model="config.columnVisible[key]" class="vis-check">
      </div>
    </template>

  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import MatchView from '@/components/MatchView.vue';
import { PREMATCH_COLUMNS, PROGRAM_COLUMNS, RESULT_COLUMNS } from '@/components/matchColumns';
import { DEMO_ROWS } from '@/preview/demoData';
import { useConfigStore } from '@/stores/configStore';
import { DEFAULT_ACCENT, DEFAULT_PRIMARY, THEMES, normalizeTheme } from '@/theme/themes';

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

const PREVIEW_COLUMNS = { program: PROGRAM_COLUMNS, results: RESULT_COLUMNS, prematch: PREMATCH_COLUMNS };

const previewKind = ref('program');
const previewRows = computed(() => DEMO_ROWS[previewKind.value]().slice(0, 2));

const SECTIONS = {
  left:     { label: 'Links',         bg: 'leftBoxColor',     text: 'leftBoxText',     bgDefault: '#b40808', textDefault: '#ffffff' },
  leftMid:  { label: 'Links-midden',  bg: 'leftMidBoxColor',  text: 'leftMidBoxText',  bgDefault: '#000000', textDefault: '#ffffff' },
  mid:      { label: 'Midden',        bg: 'midBoxColor',      text: 'midBoxText',      bgDefault: '#de0b0b', textDefault: '#ffffff' },
  rightMid: { label: 'Rechts-midden', bg: 'rightMidBoxColor', text: 'rightMidBoxText', bgDefault: '#000000', textDefault: '#ffffff' },
  right:    { label: 'Rechts',        bg: 'rightBoxColor',    text: 'rightBoxText',    bgDefault: '#b40808', textDefault: '#ffffff' },
};

const { config } = useConfigStore();
const themeKey = computed(() => normalizeTheme(config.theme));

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
.styling-container {
  padding: 24px 20px;
  width: 100%;
  max-width: 460px;
  background: rgba(255, 255, 255, 0.94);
  color: #1e293b;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.22);
}

h2 {
  margin: 0 0 16px;
  font-size: 1.2em;
  font-weight: 700;
  color: #0f172a;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.hint {
  margin: -4px 0 12px;
  font-size: 0.8em;
  color: #64748b;
  text-align: left;
}

.theme-select {
  flex: 1;
  min-width: 0;
  padding: 7px 10px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9em;
  font-family: inherit;
  background: #f8fafc;
  color: #0f172a;
}

.theme-select:disabled {
  opacity: 0.6;
}

.unit {
  font-size: 0.85em;
  color: #475569;
}

.preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 18px 0 8px;
}

.preview-head .section-label {
  margin: 0;
}

.preview-select {
  flex: 0 0 auto;
}

/* The preview uses the real display components; the page background is the
   classic image, the other styles get their own canvas. */
.theme-preview {
  max-height: 420px;
  overflow: hidden;
  padding: 10px;
  border-radius: 8px;
  background: var(--scv-canvas);
  border: 1px solid rgba(0, 0, 0, 0.08);
  margin-bottom: 8px;
}

/* One card per row in the narrow settings column. */
.theme-preview :deep(.scv-card-grid) {
  display: block;
  margin: 0;
  padding: 0;
}

.theme-preview :deep(.scv-card-grid > .scv-card) {
  width: auto;
  margin: 0 0 10px;
}

hr {
  border: none;
  border-top: 1px solid rgba(0, 0, 0, 0.07);
  margin: 14px 0 10px;
}

.matchEntry {
  display: flex;
  gap: 2px;
  margin-bottom: 20px;
  min-height: 36px;
}

.matchEntry > div {
  padding: 10px 6px;
  text-align: center;
  font-weight: 700;
  font-size: 0.82em;
  letter-spacing: 0.02em;
}

.section-label {
  font-size: 0.78em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
  margin-bottom: 8px;
  margin-top: 2px;
}

.form-group {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.layout-row {
  margin-top: 4px;
}

label {
  font-weight: 600;
  font-size: 0.85em;
  color: #475569;
  flex: 1;
  min-width: 48px;
}

.vis-label {
  font-weight: 600;
  font-size: 0.85em;
  color: #475569;
  flex: none;
  white-space: nowrap;
}

.small-number {
  width: 58px;
  padding: 6px 8px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9em;
  font-family: inherit;
  background: #f8fafc;
  color: #0f172a;
  outline: none;
  text-align: center;
}

.small-number:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  background: #fff;
}

.vis-check {
  width: 16px;
  height: 16px;
  accent-color: #2563eb;
  cursor: pointer;
}

.color-input-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
}

.color-input-wrapper input[type="color"] {
  width: 36px;
  height: 36px;
  padding: 2px;
  border: 1.5px solid #e2e8f0;
  border-radius: 6px;
  cursor: pointer;
  background: transparent;
}

.color-input-wrapper input[type="text"] {
  width: 76px;
  padding: 6px 8px;
  border: 1.5px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.85em;
  font-family: 'Courier New', monospace;
  text-transform: uppercase;
  background: #f8fafc;
  color: #0f172a;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
  outline: none;
}

.color-input-wrapper input[type="text"]:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  background: #fff;
}
</style>
