import { getSitePreferences } from './site-preferences.js';

export const SESSION_KEY = 'winnebago-insights';
const STARTED_KEY = 'winnebago-insights-observing';

export default function createSession(force = false) {
  const flags = new URLSearchParams(window.location.search).getAll('insights');
  const explicit = flags.length === 1 && flags[0] === '1';
  let stored;
  let started = false;
  let unavailable = false;
  function storageFailure() {
    unavailable = true;
    // eslint-disable-next-line no-console
    console.warn('Insights tab preferences are unavailable; this document only.');
  }
  if (getSitePreferences().functional) {
    try {
      stored = sessionStorage.getItem(SESSION_KEY);
      started = sessionStorage.getItem(STARTED_KEY) === 'yes';
    } catch { storageFailure(); }
  }
  const active = force || explicit || (!flags.length && ['open', 'closed'].includes(stored));
  return {
    active,
    open: force || explicit || stored === 'open',
    started: active && started,
    get unavailable() { return unavailable; },
    setOpen(open) {
      if (!getSitePreferences().functional) return;
      try { sessionStorage.setItem(SESSION_KEY, open ? 'open' : 'closed'); } catch { storageFailure(); }
    },
    setStarted(value) {
      if (value && !getSitePreferences().functional) return;
      try {
        if (value) sessionStorage.setItem(STARTED_KEY, 'yes');
        else sessionStorage.removeItem(STARTED_KEY);
      } catch { storageFailure(); }
    },
    clear() {
      try {
        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(STARTED_KEY);
      } catch { storageFailure(); }
    },
  };
}
