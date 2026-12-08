import { loadCSS } from './aem.js';
import { getSitePreferences, getAnalyticsStatus } from './site-preferences.js';
import { resolveAudience, PERSONA_AUDIENCES, CITY_AUDIENCE_NAMES } from './persona-profile.js';
import { readVisitorProfile } from './city-audiences.js';
import createSession from './insights-session.js';
import createObservations, { safePath } from './insights-observations.js';
import { CLASSIFICATION_SOURCES } from './analytics-classification.js';

let controller;
let initializing;
const STAGES = {
  loader_scheduled: 'Loader scheduled',
  loader_loaded: 'Loader loaded',
  loader_failed: 'Loader failed',
  page_view_queued: 'Page view queued in gtag',
  persona_property_set: 'Demo persona set for the next GA event',
  classification_change_queued: 'Classification transition queued in gtag',
};

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function rows(list, values) {
  list.replaceChildren(...values.map(([key, value]) => {
    const row = element('div');
    row.append(element('dt', key), element('dd', String(value)));
    return row;
  }));
}

export function browserInformation() {
  const ua = navigator.userAgent || '';
  const browser = [['Edge', /Edg\/(\d+)/], ['Firefox', /Firefox\/(\d+)/],
    ['Chrome', /Chrome\/(\d+)/], ['Safari', /Version\/(\d+).*Safari/]]
    .find(([, expression]) => expression.test(ua));
  let os = 'Not reported';
  if (/Android/.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
  else if (/Windows/.test(ua)) os = 'Windows';
  else if (/Macintosh/.test(ua)) os = 'macOS';
  else if (/Linux/.test(ua)) os = 'Linux';
  let timezone = 'Unavailable';
  try { timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || timezone; } catch {
    // eslint-disable-next-line no-console
    console.warn('Insights browser timezone is unavailable.');
  }
  return [
    ['Browser (reported)', browser ? `${browser[0]} ${ua.match(browser[1])[1]}` : 'Not reported'],
    ['Platform (reported)', os],
    ['Device (reported)', /Mobile|iPhone|Android/.test(ua) ? 'Mobile' : 'Desktop / tablet'],
    ['Language (reported)', /^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i.test(navigator.language || '') ? navigator.language : 'Not reported'],
    ['Timezone (reported)', timezone],
    ['Global Privacy Control', navigator.globalPrivacyControl === undefined ? 'Not reported' : String(navigator.globalPrivacyControl)],
  ];
}

async function buildInsights(force) {
  const session = createSession(force);
  if (!session.active) return null;
  await loadCSS(new URL('../styles/insights.css', import.meta.url).href);
  const panel = element('aside', undefined, 'winnebago-insights');
  panel.id = 'winnebago-insights';
  panel.dataset.insightsUi = '';
  panel.setAttribute('aria-labelledby', 'winnebago-insights-title');
  const header = element('div', undefined, 'insights-header');
  const heading = element('div');
  const title = element('h2', 'This session');
  title.id = 'winnebago-insights-title';
  heading.append(element('p', 'GOOGLE ANALYTICS INSIGHTS', 'insights-eyebrow'), title);
  const close = element('button', 'Close', 'insights-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close Insights booklet');
  header.append(heading, close);
  const content = element('div', undefined, 'insights-content');
  const status = element('p', '', 'insights-status');
  status.setAttribute('role', 'status');
  const privacy = element('button', 'Privacy Settings');
  privacy.type = 'button';
  privacy.setAttribute('data-site-preferences', '');
  const start = element('button', 'Stop and clear session', 'insights-start');
  start.type = 'button';
  const actions = element('div', undefined, 'insights-actions');
  actions.append(start, privacy);
  const summary = element('dl', undefined, 'insights-overview');
  content.append(status, actions, summary);
  function section(label, open = false) {
    const card = element('details', undefined, 'insights-section');
    card.open = open;
    const body = element('div', undefined, 'insights-section-body');
    card.append(element('summary', label), body);
    content.append(card);
    return body;
  }
  const visitor = section('Visitor', true);
  const browser = element('dl');
  const locationStatus = element('p', 'Coarse CDN location has not been requested.');
  locationStatus.setAttribute('role', 'status');
  const locationFields = element('dl');
  const location = element('button', 'Show coarse CDN location');
  location.type = 'button';
  visitor.append(element('p', 'Browser fields are sampled only while Functional-consented local recording is on. Location requires a separate click; city/country only, never sent to GA.'), browser, locationStatus, locationFields, location);
  const personalization = element('dl');
  section('Personalization', true).append(element('p', 'Demo audience choices, not authenticated identity or GA audience reporting.'), personalization);
  const components = element('ul');
  section('Components seen', true).append(element('p', 'Loaded blocks at least 10% visible. Local observations, not GA events.'), components);
  const links = element('ul');
  section('Links clicked on this page', true).append(element('p', 'Per-document counts. Session journey below retains clicks across pages. Stable component labels only; no form text, addresses, or query strings.'), links);
  const activity = element('ol');
  section('Local activity').append(activity);
  const journey = element('dl');
  const journeyEntries = element('ol', undefined, 'insights-journey');
  const clearJourney = element('button', 'Clear');
  clearJourney.type = 'button';
  clearJourney.setAttribute('aria-label', 'Clear session journey');
  section('Session journey', true).append(
    element('p', 'Local session activity, not GA reporting. Safe page categories and approved link labels only; other labels become Site link. Up to 40 clicks in this tab.'),
    journey,
    journeyEntries,
    clearJourney,
  );
  const transport = element('dl');
  const stream = element('ol');
  section('Live hit stream', true).append(
    element('p', 'Queued means this site called gtag. Loader loaded does not confirm a collection request or Google processing. Requests and reporting receipt are unknown here.'),
    transport,
    stream,
  );
  const footer = element('div', undefined, 'insights-footer');
  const reporting = element('a', 'Open Google Realtime (account report)');
  reporting.href = 'https://analytics.google.com/analytics/web/#/a418099022p566728539/realtime/overview';
  reporting.target = '_blank';
  reporting.rel = 'noopener noreferrer';
  footer.append(element('p', 'Observed here, not Google reporting. Counters are per document; Session journey continues in this tab. Close hides the booklet; Stop clears and pauses recording.'), reporting);
  panel.append(header, content, footer);
  const reopen = element('button', 'Insights', 'insights-reopen');
  reopen.type = 'button';
  reopen.dataset.insightsUi = '';
  reopen.setAttribute('aria-label', 'Open Insights booklet');
  document.body.append(panel, reopen);
  let consent = getSitePreferences();
  if (!consent.functional) session.clear();
  let started = false;
  window.winnebagoInsightsActive = false;
  let browserFields = [];
  let gaRecords = [];
  let profile;
  let profileAbort;
  let epoch = 0;
  let priorFocus;
  let frame;
  let render;
  function scheduleRender() {
    if (!frame) frame = requestAnimationFrame(() => { frame = undefined; render(); });
  }
  const observations = createObservations(scheduleRender, (entry) => {
    session.recordJourney(entry);
    scheduleRender();
  });

  function clearProfile() {
    epoch += 1;
    profileAbort?.abort();
    profileAbort = undefined;
    profile = undefined;
    locationFields.replaceChildren();
    locationStatus.textContent = 'Coarse CDN location has not been requested.';
  }
  function setOpen(open, persist = true) {
    if (open) priorFocus = document.activeElement;
    panel.hidden = !open;
    reopen.hidden = open;
    if (persist) session.setOpen(open);
    if (open) {
      close.focus({ preventScroll: true });
      render(true);
    } else {
      clearProfile();
      if (priorFocus?.isConnected && priorFocus !== document.body) {
        priorFocus.focus({ preventScroll: true });
      }
    }
  }
  function stop() {
    started = false;
    window.winnebagoInsightsActive = false;
    session.setStarted(false);
    observations.stop();
    browserFields = [];
    gaRecords = [];
    clearProfile();
    render(true);
  }
  function begin() {
    if (started || !getSitePreferences().functional) return;
    started = true;
    window.winnebagoInsightsActive = true;
    session.setOpen(!panel.hidden);
    session.setStarted(true);
    browserFields = browserInformation();
    observations.start();
    render();
  }
  render = (forceRender = false) => {
    if (panel.hidden && !forceRender) return;
    const local = observations.snapshot();
    const ga = getAnalyticsStatus();
    let analyticsBasis = 'Off / unavailable';
    if (consent.analyticsSource === 'default-policy') analyticsBasis = 'Default policy; not affirmative opt-in';
    else if (consent.analyticsSource === 'saved-choice') analyticsBasis = 'Saved choice';
    status.textContent = started ? 'Local observations on. Booklet observations are not GA events.'
      : 'Local observations off. Allow Functional to start automatically.';
    if (!started && consent.functional) {
      status.textContent = 'Local session stopped. Choose Resume local session to restart.';
    }
    if (session.unavailable) status.textContent += ' Tab storage unavailable; this document only.';
    start.textContent = started || !consent.functional ? 'Stop and clear session' : 'Resume local session';
    start.disabled = !started && !consent.functional;
    rows(summary, [['Components', local.components.length], ['Clicks on this page', local.clicks], ['Scroll', `${local.maximum}%`], ['GA queued here', gaRecords.filter((record) => record.stage === 'page_view_queued').length]]);
    rows(browser, started ? [...browserFields, ['Viewport', `${window.innerWidth} x ${window.innerHeight} CSS px`]] : [['Browser details', 'Not sampled']]);
    const audience = started ? resolveAudience(
      new URLSearchParams(window.location.search),
      window.demoProfile,
    ) : undefined;
    const known = [
      ...PERSONA_AUDIENCES, ...Object.keys(CITY_AUDIENCE_NAMES),
      'mobile', 'desktop', 'default',
    ];
    const variants = started ? [...document.querySelectorAll('main [data-audience]')]
      .map((node) => (known.includes(node.dataset.audience) ? node.dataset.audience : 'Unrecognized (omitted)')) : [];
    rows(personalization, [['Demo audience', audience || 'Not observed'], ['Rendered section audiences', variants.length ? variants.join(', ') : 'None observed']]);
    const entries = session.journey();
    rows(journey, [['Current page', started ? safePath(window.location.pathname) : 'Not observed'], ['Scope', session.unavailable ? 'This document only' : 'This tab session'], ['Identity', 'No user IDs collected']]);
    journeyEntries.replaceChildren(...entries.map((entry) => {
      const item = element('li');
      const time = element('time', new Date(entry.time).toLocaleTimeString());
      time.dateTime = new Date(entry.time).toISOString();
      const fields = element('dl');
      rows(fields, [['Source page', entry.source], ['Clicked link', entry.label], ['Destination', entry.destination]]);
      item.append(time, fields);
      return item;
    }));
    if (!entries.length) journeyEntries.append(element('li', 'No session clicks observed.'));
    clearJourney.disabled = !started || !entries.length;
    components.replaceChildren(...local.components.map((item) => element('li', `${item.name}: ${item.sightings} sightings`)));
    links.replaceChildren(...local.links.map((item) => element('li', `${item.label}: ${item.count} | ${item.destination}`)));
    if (!components.children.length) components.append(element('li', local.visibilityAvailable ? 'None observed yet' : 'IntersectionObserver unavailable'));
    if (!links.children.length) links.append(element('li', 'None observed yet'));
    activity.replaceChildren(...local.records.slice().reverse().map((record) => {
      let detail = record.type;
      if (record.type === 'component') detail = `${record.name} seen`;
      if (record.type === 'link') detail = `${record.label} | ${record.destination}`;
      if (record.type === 'scroll') detail = `${record.percent}% scroll`;
      return element('li', `${detail} | ${new Date(record.time).toLocaleTimeString()}`);
    }));
    rows(transport, [['Measurement ID', ga.measurementId], ['Analytics permission', consent.analytics ? 'Allowed' : 'Off'], ['Analytics basis', analyticsBasis], ['Host', ga.liveHost ? 'Published demo' : 'Excluded from GA collection'], ['Loader', ga.loader], ['GA classification property', ga.demoPersona || 'Not set / reset'], ['Classification source (local)', CLASSIFICATION_SOURCES[ga.classificationSource] || 'Not set'], ['Classification lifetime', consent.analytics ? ga.classificationPersistence : 'Not active'], ['Current document page view', ga.pageViewQueued ? 'Queued; may predate local observations' : 'Not queued'], ['Collection / report receipt', 'Unknown; use the Google account report']]);
    stream.replaceChildren(...gaRecords.slice().reverse().map((record) => {
      const item = element('li', `${STAGES[record.stage]} | ${new Date(record.time).toLocaleTimeString()}`);
      const details = element('details');
      const fields = { stage: record.stage, measurementId: ga.measurementId };
      if (record.stage === 'page_view_queued') fields.event = 'page_view';
      if (record.stage === 'classification_change_queued') fields.event = 'demo_classification_change';
      if (CLASSIFICATION_SOURCES[record.source]) {
        fields.localClassificationSource = CLASSIFICATION_SOURCES[record.source];
      }
      if (record.stage === 'persona_property_set') {
        fields.user_properties = { demo_persona: record.demoPersona };
      }
      details.append(element('summary', 'Safe observation fields'), element('pre', JSON.stringify(fields, null, 2)));
      item.append(details);
      return item;
    }));
    if (!stream.children.length) stream.append(element('li', 'No GA activity observed during local recording.'));
    location.disabled = !started || !consent.functional || Boolean(profileAbort);
    location.textContent = profile ? 'Hide coarse CDN location' : 'Show coarse CDN location';
    rows(locationFields, profile ? [['City (approximate)', profile.city], ['Country', profile.country], ['Source', 'CDN; not GPS']] : []);
  };
  start.addEventListener('click', () => { if (started) stop(); else begin(); });
  clearJourney.addEventListener('click', () => { session.clearJourney(); render(true); });
  close.addEventListener('click', () => setOpen(false));
  reopen.addEventListener('click', () => setOpen(true));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || panel.hidden || event.defaultPrevented
      || document.querySelector('.site-preferences[open]')) return;
    event.preventDefault();
    setOpen(false);
  });
  window.addEventListener('winnebago:privacy-change', () => {
    const next = getSitePreferences();
    const revoked = (consent.functional && !next.functional)
      || (consent.analytics && !next.analytics);
    const enabled = !consent.functional && next.functional;
    consent = next;
    if (revoked) { stop(); session.clear(); } else if (enabled && !session.paused) begin();
    render();
  });
  window.addEventListener('winnebago:analytics-observation', (event) => {
    if (!started || !getSitePreferences().functional
      || typeof event.detail?.stage !== 'string' || !Object.hasOwn(STAGES, event.detail.stage)
      || event.detail.measurementId !== getAnalyticsStatus().measurementId) return;
    const persona = ['shopper', 'owner', 'upgrader'].includes(event.detail.demoPersona)
      ? event.detail.demoPersona : null;
    const source = typeof event.detail.classificationSource === 'string'
      && Object.hasOwn(CLASSIFICATION_SOURCES, event.detail.classificationSource)
      ? event.detail.classificationSource : null;
    gaRecords.push({
      stage: event.detail.stage, demoPersona: persona, source, time: Date.now(),
    });
    gaRecords = gaRecords.slice(-30);
    scheduleRender();
  });
  window.addEventListener('resize', scheduleRender);
  window.addEventListener('pageshow', (event) => {
    observations.resetScroll();
    if (!event.persisted) return;
    clearProfile();
    if (session.refresh()) {
      if (!started) begin();
      setOpen(session.storedOpen);
    } else {
      stop();
      setOpen(session.storedOpen, false);
    }
    render(true);
  });
  location.addEventListener('click', async () => {
    if (profile) { clearProfile(); render(); return; }
    if (!started || !getSitePreferences().functional || profileAbort) return;
    epoch += 1;
    const current = epoch;
    profileAbort = new AbortController();
    locationStatus.textContent = 'Loading coarse CDN location...';
    render();
    const value = await readVisitorProfile({ signal: profileAbort.signal });
    if (current !== epoch || panel.hidden || !started || !getSitePreferences().functional) return;
    profileAbort = undefined;
    profile = value || undefined;
    locationStatus.textContent = value ? 'Approximate city/country shown locally only.' : 'CDN location unavailable; no location was inferred.';
    render();
  });
  controller = {
    toggle: () => setOpen(panel.hidden),
    snapshot: () => ({ ...observations.snapshot(), journey: session.journey() }),
  };
  setOpen(session.open);
  if (session.started && consent.functional) begin();
  render();
  return controller;
}

export default async function initInsights({ force = false } = {}) {
  if (controller) {
    if (force) controller.toggle();
    return controller;
  }
  if (initializing) return initializing;
  initializing = buildInsights(force);
  try { return await initializing; } finally { initializing = undefined; }
}
