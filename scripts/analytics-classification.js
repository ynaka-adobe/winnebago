import { resolveGAPersona } from './persona-profile.js';

const KEY = 'winnebago-ga-classification';
export const CLASSIFICATION_SOURCES = {
  owners: 'Owners-section interest',
  discover: 'Discover-section interest',
  inventory: 'Owner clicked Shop Local Inventory',
  'next-rv': 'Owner clicked Find Your Next RV',
  demo: 'Explicit demo persona',
};
const sections = ['owners', 'discover', 'other'];
const normalizePath = (value) => value.replace(/\/+$/, '') || '/';

function readURL(value) {
  try { return new URL(value); } catch {
    // eslint-disable-next-line no-console
    console.warn('Analytics classification ignored an invalid link URL.');
    return null;
  }
}

export function successfulSection() {
  if (!document.querySelector('main') || document.querySelector('main.error')) return null;
  const status = performance.getEntriesByType('navigation')[0]?.responseStatus;
  if (status >= 400) return null;
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  if (!canonical) return null;
  const url = readURL(canonical);
  if (!url || url.origin !== window.location.origin
    || normalizePath(url.pathname) !== normalizePath(window.location.pathname)) return null;
  return /^\/(owners|discover)(?:\/|$)/.exec(window.location.pathname)?.[1] || null;
}

function validState(value) {
  const sources = {
    owners: 'owner', discover: 'shopper', inventory: 'upgrader', 'next-rv': 'upgrader',
  };
  return value && typeof value.source === 'string'
    && Object.hasOwn(sources, value.source) && sources[value.source] === value.persona
    && sections.includes(value.section) && typeof value.skipNextEntry === 'boolean';
}

export function upgradeTrigger(link) {
  if (!link.closest('main, header')
    || link.closest('form, [data-insights-ui], .site-preferences, aem-sidekick')) return null;
  const url = readURL(link.href);
  if (!url || !['https:', 'http:'].includes(url.protocol)) return null;
  if (url.origin === window.location.origin && normalizePath(url.pathname) === '/inventory') {
    return 'inventory';
  }
  if (!link.matches('.nav-link')) return null;
  const group = link.closest('header .nav-group');
  const label = group?.querySelector(':scope > .nav-group-title > .nav-group-label');
  const menu = group?.closest('.nav-menu-item')?.querySelector(':scope > .nav-menu-link');
  if (!menu || label?.textContent.trim().replace(/\s+/g, ' ').toLowerCase() !== 'find your next rv') {
    return null;
  }
  const parent = readURL(menu.href);
  return parent?.origin === window.location.origin
    && normalizePath(parent.pathname) === '/shopping-tools' ? 'next-rv' : null;
}

export default function createClassification(allowed) {
  let state;
  let loaded = false;
  let evaluated = false;
  let resetSeen = false;
  let storageAvailable = true;
  function unavailable() {
    storageAvailable = false;
    // eslint-disable-next-line no-console
    console.warn('Analytics classification storage unavailable; this document only.');
  }
  function save() {
    try {
      if (state) sessionStorage.setItem(KEY, JSON.stringify(state));
      else sessionStorage.removeItem(KEY);
    } catch { unavailable(); }
  }
  function clear() {
    state = undefined;
    loaded = true;
    evaluated = false;
    save();
  }
  return {
    clear,
    get persistence() {
      return storageAvailable ? 'This tab until reset or withdrawal'
        : 'This document only (storage unavailable)';
    },
    reenter() {
      state = undefined;
      loaded = false;
      evaluated = false;
      resetSeen = false;
    },
    resolve(params, profile) {
      if (!allowed()) return { persona: null, source: null };
      if (!loaded) {
        loaded = true;
        try {
          const raw = sessionStorage.getItem(KEY);
          if (raw) {
            const value = JSON.parse(raw);
            if (validState(value)) {
              state = {
                persona: value.persona,
                source: value.source,
                section: value.section,
                skipNextEntry: value.skipNextEntry,
              };
            } else {
              // eslint-disable-next-line no-console
              console.warn('Invalid analytics classification discarded.');
              save();
            }
          }
        } catch { unavailable(); }
      }
      if (params.has('demo-profile-reset') && !resetSeen) clear();
      resetSeen = params.has('demo-profile-reset');
      if (!evaluated) {
        evaluated = true;
        const section = successfulSection() || 'other';
        if (state?.skipNextEntry) state.skipNextEntry = false;
        else if (section !== 'other' && (!state || state.section !== section)) {
          state = {
            persona: section === 'owners' ? 'owner' : 'shopper',
            source: section,
            section,
            skipNextEntry: false,
          };
        }
        if (state) { state.section = section; save(); }
      }
      const persona = state?.persona || resolveGAPersona(params, profile);
      return { persona, source: state ? state.source : persona && 'demo' };
    },
    upgrade(source) {
      if (!allowed() || !['inventory', 'next-rv'].includes(source)) return false;
      state = {
        persona: 'upgrader', source, section: successfulSection() || 'other', skipNextEntry: true,
      };
      evaluated = true;
      save();
      return true;
    },
  };
}
