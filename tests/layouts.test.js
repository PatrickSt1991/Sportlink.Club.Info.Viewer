// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import Toast from 'vue-toastification';
import App from '@/App.vue';
import router from '@/router';
import { CONFIG_STORAGE_KEY } from '@/stores/configStore';
import { GAME_TYPES } from '@/config';
import program from './fixtures/sportlinkApiProgram.json';

const jsonResponse = (body) => ({ ok: true, status: 200, json: () => Promise.resolve(body), arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) });

function mockFetch() {
  globalThis.fetch = vi.fn((url) => {
    const u = String(url);
    if (u.includes('/programma') || u.includes('/uitslagen')) return Promise.resolve(jsonResponse(program));
    return Promise.resolve(jsonResponse({}));
  });
}

function saveConfig(extra = {}) {
  localStorage.setItem(
    CONFIG_STORAGE_KEY,
    JSON.stringify({
      gameType: GAME_TYPES[0],
      connectionType: 'Sportlink API',
      clientId: 'abc',
      sportLocatie: 'Sportpark Noord',
      programmaDagen: 7,
      uitslagDagen: 7,
      enableScreenSwitch: false,
      ...extra,
    })
  );
}

async function boot(path) {
  const wrapper = mount(App, { attachTo: document.body, global: { plugins: [createPinia(), router, [Toast, {}]] } });
  await router.push(path);
  await router.isReady();
  await flushPromises();
  await flushPromises();
  return wrapper;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'Date'], shouldAdvanceTime: true });
  vi.setSystemTime(new Date('2026-10-18T13:00:00+02:00'));
  globalThis.URL.createObjectURL = () => 'blob:x';
  localStorage.clear();
  mockFetch();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('style');
});

describe('themes and layouts', () => {
  it('keeps the classic table and background image by default', async () => {
    saveConfig();
    const wrapper = await boot('/match-info');
    const root = wrapper.find('.scv-root');

    expect(root.attributes('data-scv-theme')).toBe('classic');
    expect(root.attributes('data-scv-layout')).toBe('table');
    expect(wrapper.findAll('.matchEntry:not(.match-header)')).toHaveLength(3);
    expect(wrapper.find('.scv-card').exists()).toBe(false);
    expect(root.attributes('style')).toContain('--scv-col-left-bg: #b40808');
    expect(document.documentElement.getAttribute('style')).toContain('url(');
    expect(wrapper.find('.app-version').text()).toMatch(/^v\d+\.\d+\.\d+$/);
    wrapper.unmount();
  });

  it('renders cards with club colours, initials and home/away classes for Modern', async () => {
    saveConfig({ theme: 'modern', primaryColor: '#ffd200' });
    const wrapper = await boot('/match-info');
    const root = wrapper.find('.scv-root');

    expect(root.attributes('data-scv-layout')).toBe('cards');
    // Yellow needs dark text to stay readable.
    expect(root.attributes('style')).toContain('--scv-primary-contrast: #0f172a');
    // Column colours belong to the classic look only.
    expect(root.attributes('style')).not.toContain('--scv-col-left-bg');

    expect(wrapper.findAll('.scv-card')).toHaveLength(3);
    const card = wrapper.find('.scv-card[data-team="SV Test 5"]');
    expect(card.classes()).toContain('scv-match--thuis');
    expect(card.find('.scv-logo--initials').text()).toBe('ST');
    expect(card.find('.scv-time').text()).toBe('15:00');
    expect(card.find('.scv-chip--veld').text()).toContain('Kunstgras');
    // Plain canvas instead of the background image.
    expect(document.documentElement.getAttribute('style')).toMatch(/background: (rgb\(233, 238, 245\)|#e9eef5)/);
    wrapper.unmount();
  });

  it('renders a list for Compact and lets an explicit layout win over the preset', async () => {
    saveConfig({ theme: 'compact' });
    let wrapper = await boot('/match-info');
    expect(wrapper.findAll('.scv-list-item')).toHaveLength(3);
    wrapper.unmount();

    saveConfig({ theme: 'compact', layout: 'table' });
    wrapper = await boot('/match-results');
    expect(wrapper.find('.scv-root').attributes('data-scv-layout')).toBe('table');
    expect(wrapper.find('.scv-list-item').exists()).toBe(false);
    wrapper.unmount();
  });

  it('forces the dark palette for the Donker style', async () => {
    saveConfig({ theme: 'dark', themeMode: 'light' });
    const wrapper = await boot('/match-info');
    expect(wrapper.find('.scv-root').attributes('data-scv-scheme')).toBe('dark');
    expect(document.documentElement.getAttribute('style')).toMatch(/background: (rgb\(11, 18, 32\)|#0b1220)/);
    wrapper.unmount();
  });
});

describe('team filter and next match', () => {
  it('only shows the teams in the filter', async () => {
    saveConfig({ teamFilter: 'Test 1, SV Test 2' });
    const wrapper = await boot('/match-info');
    const rows = wrapper.findAll('.matchEntry:not(.match-header)');
    expect(rows.map((row) => row.attributes('data-team'))).toEqual(['SV Test 1', 'SV Test 2']);
    wrapper.unmount();
  });

  it('shows one card per team with its next match and the free text', async () => {
    saveConfig({ theme: 'modern', nextMatchText: 'Wedstrijdbal: Bakkerij Jansen' });
    const wrapper = await boot('/next-match');

    expect(wrapper.find('#topbar').text()).toBe('Volgende wedstrijd');
    const cards = wrapper.findAll('.scv-next-match .scv-card');
    expect(cards.map((card) => card.find('.scv-card__title').text())).toEqual(['SV Test 5', 'SV Test 1', 'SV Test 2', 'FC Gast 3']);
    expect(cards[0].find('.scv-card__note').text()).toBe('Wedstrijdbal: Bakkerij Jansen');
    // Looks beyond the programma window: A3 is four weeks away.
    expect(globalThis.fetch.mock.calls.some(([url]) => String(url).includes('aantaldagen=60'))).toBe(true);
    wrapper.unmount();
  });

  it('limits the next-match cards to the team filter', async () => {
    saveConfig({ theme: 'modern', teamFilter: 'SV Test 1' });
    const wrapper = await boot('/next-match');
    const titles = wrapper.findAll('.scv-card__title').map((title) => title.text());
    expect(titles).toEqual(['SV Test 1']);
    wrapper.unmount();
  });
});

describe('style settings', () => {
  it('previews the chosen style with sample data', async () => {
    saveConfig();
    const wrapper = await boot('/settings');

    expect(wrapper.find('.theme-preview .matchEntry:not(.match-header)').exists()).toBe(true);
    expect(wrapper.find('.theme-preview .scv-topbar').text()).toContain('aankomende 7 dagen');
    expect(wrapper.find('.columns-table').exists()).toBe(true);
    // The settings page uses its own plain backdrop, not the classic photo.
    expect(document.documentElement.getAttribute('style')).toMatch(/background: (rgb\(238, 242, 247\)|#eef2f7)/);

    await wrapper.find('#scv-theme').setValue('modern');
    await flushPromises();
    expect(wrapper.find('.scv-root').attributes('data-scv-theme')).toBe('modern');
    expect(wrapper.findAll('.theme-preview .scv-card')).toHaveLength(3);
    // Column colours only apply to the classic style.
    expect(wrapper.find('.columns-table').exists()).toBe(false);

    await wrapper.find('#scv-layout').setValue('list');
    await flushPromises();
    expect(wrapper.findAll('.theme-preview .scv-list-item')).toHaveLength(3);
    wrapper.unmount();
  });
});
