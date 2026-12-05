import initSitePreferences, { getSitePreferences } from './site-preferences.js';

initSitePreferences();

const flags = new URLSearchParams(window.location.search).getAll('insights');
let resume = false;
try {
  if (flags.length === 1 && flags[0] === '0') {
    sessionStorage.removeItem('winnebago-insights');
    sessionStorage.removeItem('winnebago-insights-observing');
    sessionStorage.removeItem('winnebago-insights-journey');
  } else if (!flags.length && getSitePreferences().functional) {
    resume = ['open', 'closed'].includes(sessionStorage.getItem('winnebago-insights'));
  }
} catch {
  // eslint-disable-next-line no-console
  console.warn('Insights tab state is unavailable; activate with ?insights=1 or Sidekick.');
}
if ((flags.length === 1 && flags[0] === '1') || resume) {
  import('./insights.js').then(({ default: initialize }) => initialize()).catch((error) => {
    // eslint-disable-next-line no-console
    console.error('Insights could not open.', error);
  });
}
