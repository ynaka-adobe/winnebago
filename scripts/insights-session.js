import { getSitePreferences } from './site-preferences.js';
import { safePath, JOURNEY_LABELS, OMITTED_DESTINATIONS } from './insights-observations.js';

export const SESSION_KEY = 'winnebago-insights';
export const JOURNEY_KEY = 'winnebago-insights-journey';
const STARTED_KEY = 'winnebago-insights-observing';
const JOURNEY_LIMIT = 40;

function validEntry(value) {
  return value && Object.keys(value).length === 4
    && typeof value.source === 'string' && value.source.startsWith('/')
    && safePath(value.source) === value.source
    && JOURNEY_LABELS.includes(value.label)
    && typeof value.destination === 'string'
    && (OMITTED_DESTINATIONS.includes(value.destination)
      || (value.destination.startsWith('/') && safePath(value.destination) === value.destination))
    && Number.isSafeInteger(value.time) && value.time >= 0 && value.time <= Date.now() + 1000;
}

export default function createSession(force = false) {
  const flags = new URLSearchParams(window.location.search).getAll('insights');
  const explicit = flags.length === 1 && flags[0] === '1';
  let stored;
  let started = false;
  let paused = false;
  let unavailable = false;
  let journey = [];
  function storageFailure() {
    if (!unavailable) {
      // eslint-disable-next-line no-console
      console.warn('Insights tab storage is unavailable; continuation and stored cleanup may fail.');
    }
    unavailable = true;
    stored = null;
    try {
      [JOURNEY_KEY, STARTED_KEY, SESSION_KEY].forEach((key) => sessionStorage.removeItem(key));
    } catch {
      // eslint-disable-next-line no-console
      console.warn('Stored Insights state cannot be removed while tab storage is inaccessible.');
    }
  }
  function clearJourney() {
    journey = [];
    try { sessionStorage.removeItem(JOURNEY_KEY); } catch { storageFailure(); }
  }
  function restoreJourney() {
    journey = [];
    if (!started || !getSitePreferences().functional) { clearJourney(); return; }
    try {
      const raw = sessionStorage.getItem(JOURNEY_KEY);
      if (!raw) return;
      if (raw.length > 16000) throw new Error('Oversized journey');
      const value = JSON.parse(raw);
      if (value.version !== 1 || !Array.isArray(value.entries)
        || value.entries.length > JOURNEY_LIMIT || !value.entries.every(validEntry)) {
        throw new Error('Invalid journey');
      }
      journey = value.entries;
    } catch {
      // eslint-disable-next-line no-console
      console.warn('Stored Insights journey could not be restored; clearing it.');
      clearJourney();
    }
  }
  if (getSitePreferences().functional) {
    try {
      stored = sessionStorage.getItem(SESSION_KEY);
      paused = sessionStorage.getItem(STARTED_KEY) === 'no';
    } catch { storageFailure(); }
  }
  const active = force || explicit || (!flags.length && ['open', 'closed'].includes(stored));
  started = active && getSitePreferences().functional && !paused;
  restoreJourney();
  return {
    active,
    open: force || explicit || stored === 'open',
    get started() { return started; },
    get paused() { return paused; },
    get unavailable() { return unavailable; },
    journey: () => journey.map((entry) => ({ ...entry })),
    clearJourney,
    recordJourney(entry) {
      if (!started || !getSitePreferences().functional || !validEntry(entry)) return;
      journey.push({ ...entry });
      journey = journey.slice(-JOURNEY_LIMIT);
      if (unavailable) return;
      try {
        sessionStorage.setItem(JOURNEY_KEY, JSON.stringify({ version: 1, entries: journey }));
      } catch {
        storageFailure();
      }
    },
    refresh() {
      if (!getSitePreferences().functional) {
        this.clear();
        return false;
      }
      try {
        stored = sessionStorage.getItem(SESSION_KEY);
        paused = sessionStorage.getItem(STARTED_KEY) === 'no';
        started = ['open', 'closed'].includes(stored) && !paused;
      } catch {
        storageFailure();
        started = false;
        stored = null;
      }
      if (started) restoreJourney();
      else clearJourney();
      return started;
    },
    get storedOpen() { return stored === 'open'; },
    setOpen(open) {
      if (!getSitePreferences().functional || unavailable) return;
      try {
        sessionStorage.setItem(SESSION_KEY, open ? 'open' : 'closed');
        stored = open ? 'open' : 'closed';
      } catch { storageFailure(); }
    },
    setStarted(value) {
      if (value && !getSitePreferences().functional) return;
      started = value;
      paused = !value;
      if (!value) clearJourney();
      if (unavailable) return;
      try {
        if (value) sessionStorage.setItem(STARTED_KEY, 'yes');
        else if (getSitePreferences().functional && ['open', 'closed'].includes(stored)) {
          sessionStorage.setItem(STARTED_KEY, 'no');
        } else sessionStorage.removeItem(STARTED_KEY);
      } catch { storageFailure(); }
    },
    clear() {
      started = false;
      paused = false;
      stored = null;
      clearJourney();
      try {
        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(STARTED_KEY);
      } catch { storageFailure(); }
    },
  };
}
