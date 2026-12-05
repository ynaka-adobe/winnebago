import { loadCSS } from './aem.js';
import createClassification, { upgradeTrigger, successfulSection } from './analytics-classification.js';

const STORAGE_KEY = 'winnebago-site-preferences';
const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
const MEASUREMENT_ID = 'G-S2JFE1LDXJ';
const LIVE_HOST = 'winnebago.xsc.demo.adobe.com';

function readPreferences(allowDefault = true) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      if (!allowDefault) return null;
      const probe = `${STORAGE_KEY}-availability`;
      if (localStorage.getItem(probe) !== null) {
        // eslint-disable-next-line no-console
        console.warn('Site preference storage cannot be safely checked; analytics remains off.');
        return null;
      }
      try {
        localStorage.setItem(probe, 'available');
        if (localStorage.getItem(probe) !== 'available') throw new Error('Storage did not retain probe');
      } finally {
        localStorage.removeItem(probe);
      }
      return { functional: false, analytics: true, defaultAnalytics: true };
    }
    const value = JSON.parse(raw);
    const age = Date.now() - (value?.savedAt ?? NaN);
    if (value?.version === 1 && typeof value.analytics === 'boolean'
      && typeof value.functional === 'boolean' && Number.isFinite(value.savedAt)
      && age >= 0 && age < MAX_AGE) {
      return {
        version: 1,
        savedAt: value.savedAt,
        functional: value.functional,
        analytics: value.analytics,
      };
    }
    // eslint-disable-next-line no-console
    console.warn('Site preferences are expired or invalid; optional services remain disabled.');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('Cannot read site preferences; optional services remain disabled.', error);
  }
  return null;
}

let preferencesReader = readPreferences;
let analyticsReader = () => ({ loader: 'not requested', pageViewQueued: false });

export function getSitePreferences() {
  const value = preferencesReader();
  let analyticsSource = 'off';
  if (value?.analytics) analyticsSource = value.defaultAnalytics ? 'default-policy' : 'saved-choice';
  return {
    functional: value?.functional === true,
    analytics: value?.analytics === true,
    decided: Boolean(value) && value.defaultAnalytics !== true,
    analyticsSource,
  };
}

export function getAnalyticsStatus() {
  return {
    ...analyticsReader(),
    measurementId: MEASUREMENT_ID,
    liveHost: window.location.hostname === LIVE_HOST,
  };
}

function notifyPrivacy() {
  window.dispatchEvent(new CustomEvent('winnebago:privacy-change', { detail: getSitePreferences() }));
}

function notifyAnalytics(stage) {
  if (!window.winnebagoInsightsActive || !getSitePreferences().functional) return;
  const detail = { stage, measurementId: MEASUREMENT_ID };
  if (stage === 'page_view_queued') detail.event = 'page_view';
  if (stage === 'classification_change_queued') detail.event = 'demo_classification_change';
  if (stage === 'persona_property_set') detail.demoPersona = getAnalyticsStatus().demoPersona;
  detail.classificationSource = getAnalyticsStatus().classificationSource;
  window.dispatchEvent(new CustomEvent('winnebago:analytics-observation', {
    detail,
  }));
}

function removeCookies(pattern) {
  const { hostname } = window.location;
  const domains = ['', hostname];
  const pathParts = window.location.pathname.split('/').filter(Boolean);
  const paths = ['/', ...pathParts.map((part, index) => `/${pathParts.slice(0, index + 1).join('/')}`)];
  document.cookie.split(';').map((cookie) => cookie.trim().split('=')[0])
    .filter((name) => pattern.test(name)).forEach((name) => {
      domains.forEach((domain) => paths.forEach((path) => {
        document.cookie = `${name}=;Max-Age=0;Path=${path};SameSite=Lax${domain ? `;Domain=${domain}` : ''}`;
      }));
    });
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

export default async function initSitePreferences() {
  if (document.querySelector('.site-preferences')) return;
  let preferences = readPreferences();
  let loading = false;
  let loaded = false;
  let configured = false;
  let pageViewSent = false;
  let failed = false;
  let lastPersona;
  let lastSource;
  let pendingClassificationEvent = false;
  let returnFocus;
  const analyticsAllowed = () => preferences?.analytics === true
    && window.location.hostname === LIVE_HOST;
  const classification = createClassification(analyticsAllowed);
  preferencesReader = () => preferences;
  analyticsReader = () => {
    let loader = 'not requested';
    if (loading) loader = 'scheduled';
    if (loaded) loader = 'loaded';
    if (failed) loader = 'failed';
    return {
      loader,
      pageViewQueued: pageViewSent,
      demoPersona: lastPersona ?? null,
      classificationSource: lastSource ?? null,
      classificationPersistence: classification.persistence,
    };
  };
  window[`ga-disable-${MEASUREMENT_ID}`] = !analyticsAllowed();

  const dialog = node('dialog', 'site-preferences');
  dialog.setAttribute('aria-labelledby', 'site-preferences-title');
  dialog.setAttribute('aria-describedby', 'site-preferences-description');
  const heading = node('h2', '', 'Privacy Settings');
  heading.id = 'site-preferences-title';
  const close = node('button', 'site-preferences-close', 'Close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close privacy settings');
  const introduction = node('div', 'site-preferences-introduction');
  const description = node('p', '', 'Google Analytics starts immediately by default for new visitors to this demo. This default is not an affirmative opt-in. Saved opt-outs remain respected. Functional tools require a separate choice. You can turn Analytics off here at any time.');
  description.id = 'site-preferences-description';
  const privacy = node('a', '', 'Privacy Policy');
  privacy.href = '/privacy-policy';
  introduction.append(heading, close, description, privacy);
  const tabs = node('div', 'site-preferences-tabs');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Privacy settings views');
  const content = node('div', 'site-preferences-content');
  const controls = [];
  const services = [
    ['functional', 'Functional', 'Allow explicitly started local demo tools and remember demo personalization preferences.', 'Demo preferences', 'First-party demoProfile storage and explicitly activated local Insights diagnostics. No advertising service is connected.'],
    ['essential', 'Essential', 'Required to save your privacy choices.', 'Privacy preferences', 'First-party local storage for your choices, retained for up to 180 days. Always enabled.'],
    ['analytics', 'Analytics', 'Allow Google Analytics to measure page views, demo persona and section interest.', 'Google Analytics', 'Google Analytics 4 (G-S2JFE1LDXJ) measures page views and Owner-to-Upgrader shopping transitions. Section interest is remembered only in this tab while Analytics is allowed. These classifications are not verified ownership or identity. Page URLs exclude query strings and fragments. Advertising features are disabled.'],
  ];
  ['Categories', 'Services'].forEach((name, index) => {
    const tab = node('button', '', name);
    tab.type = 'button';
    tab.id = `site-preferences-tab-${index}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `site-preferences-panel-${index}`);
    const panel = node('div', 'site-preferences-panel');
    panel.id = `site-preferences-panel-${index}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    services.forEach(([key, title, summary, service, detail]) => {
      const card = node('label', 'site-preferences-card');
      const copy = node('span', 'site-preferences-card-copy');
      copy.append(node('strong', '', index ? service : title), node('span', '', index ? detail : summary));
      const input = node('input', 'site-preferences-switch');
      input.type = 'checkbox';
      input.name = key;
      input.setAttribute('role', 'switch');
      input.setAttribute('aria-label', index ? service : title);
      if (key === 'essential') {
        input.checked = true;
        input.disabled = true;
      }
      input.addEventListener('change', () => {
        controls.filter((control) => control.name === key)
          .forEach((control) => { control.checked = input.checked; });
      });
      controls.push(input);
      card.append(copy, input);
      panel.append(card);
    });
    const activate = () => {
      [...tabs.children].forEach((button) => {
        const selected = button === tab;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      [...content.children].forEach((view) => { view.hidden = view !== panel; });
    };
    tab.addEventListener('click', activate);
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let target = [...tabs.children].find((button) => button !== tab);
      if (event.key === 'Home') target = tabs.firstElementChild;
      if (event.key === 'End') target = tabs.lastElementChild;
      target.click();
      target.focus();
    });
    tabs.append(tab);
    content.append(panel);
    if (!index) {
      tab.setAttribute('aria-selected', 'true');
      tab.tabIndex = 0;
    } else {
      tab.setAttribute('aria-selected', 'false');
      tab.tabIndex = -1;
      panel.hidden = true;
    }
  });
  const status = node('p', 'site-preferences-status');
  status.setAttribute('role', 'status');
  if (preferences?.defaultAnalytics) {
    status.textContent = 'Analytics is on by default, not by your saved choice. Save with Analytics off to opt out; closing without saving also opts out.';
  } else if (!preferences) {
    status.textContent = 'Analytics remains off because a safe saved choice or fresh-visitor storage state could not be established. Check your storage settings or save an explicit choice.';
  }
  const actions = node('div', 'site-preferences-actions');
  const save = node('button', 'site-preferences-save', 'Save Settings');
  const accept = node('button', 'site-preferences-accept', 'Accept All');
  [save, accept].forEach((button) => { button.type = 'button'; });
  actions.append(save, accept);
  dialog.append(introduction, tabs, content, status, actions);
  document.body.append(dialog);
  const floating = node('button', 'site-preferences-floating');
  floating.type = 'button';
  floating.hidden = true;
  floating.style.display = 'none';
  floating.setAttribute('aria-label', 'Privacy Settings');
  floating.setAttribute('data-site-preferences', '');
  floating.title = 'Privacy Settings';
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const fingerprint = document.createElementNS(svgNamespace, 'svg');
  fingerprint.setAttribute('viewBox', '0 0 32 32');
  fingerprint.setAttribute('aria-hidden', 'true');
  [
    'M5 14C5 7 10 3 16 3C22 3 27 8 27 14',
    'M9 11C10 7 13 6 16 6C21 6 24 10 24 15C24 21 22 25 19 29',
    'M6 18C6 23 8 27 12 29',
    'M9 16C9 12 12 10 16 10C20 10 22 13 22 16C22 22 19 27 17 29',
    'M12 17C12 14 14 13 16 13C18 13 19 15 19 17C19 22 17 25 15 27',
    'M16 16C16 21 14 23 12 24',
  ].forEach((data) => {
    const path = document.createElementNS(svgNamespace, 'path');
    path.setAttribute('d', data);
    fingerprint.append(path);
  });
  floating.append(fingerprint);
  document.body.append(floating);

  function stopAnalytics(clearClassification = true) {
    window[`ga-disable-${MEASUREMENT_ID}`] = true;
    lastPersona = undefined;
    lastSource = undefined;
    pendingClassificationEvent = false;
    if (clearClassification) classification.clear();
    removeCookies(/^_ga(?:_|$)/);
  }

  function applyFunctional() {
    if (preferences?.functional) return;
    removeCookies(/^demoProfile$/);
    try {
      localStorage.removeItem('demoProfile');
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn('Cannot clear stored demo preferences.', error);
    }
    try {
      ['winnebago-insights', 'winnebago-insights-observing', 'winnebago-insights-journey']
        .forEach((key) => sessionStorage.removeItem(key));
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn('Cannot clear stored Insights session.', error);
    }
  }

  function syncPersona() {
    if (!analyticsAllowed() || typeof window.gtag !== 'function') return;
    const profile = preferences?.functional ? window.demoProfile : {};
    const { persona, source } = classification.resolve(
      new URLSearchParams(window.location.search),
      profile,
    );
    lastSource = source;
    if (persona !== 'upgrader') pendingClassificationEvent = false;
    if (persona === lastPersona) return;
    window.gtag('set', 'user_properties', { demo_persona: persona });
    lastPersona = persona;
    notifyAnalytics('persona_property_set');
  }

  function eventFields() {
    return {
      send_to: MEASUREMENT_ID,
      page_location: `${window.location.origin}${window.location.pathname}`,
      page_referrer: '',
      page_title: 'Winnebago',
    };
  }

  function sendClassificationEvent() {
    if (!pendingClassificationEvent || !analyticsAllowed() || !loaded) return;
    pendingClassificationEvent = false;
    window.gtag('event', 'demo_classification_change', {
      ...eventFields(),
    });
    notifyAnalytics('classification_change_queued');
  }

  function hasNextPageView(event, link) {
    const destination = new URL(link.href);
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey
      || (link.target && link.target !== '_self') || link.hasAttribute('download')
      || destination.origin !== window.location.origin
      || (destination.origin === window.location.origin
        && destination.pathname === window.location.pathname
        && destination.search === window.location.search)) return false;
    return true;
  }

  function configureAnalytics() {
    if (!configured) {
      syncPersona();
      const settings = {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_flags: 'SameSite=Lax;Secure',
        cookie_domain: LIVE_HOST,
        cookie_expires: 30 * 24 * 60 * 60,
        page_location: `${window.location.origin}${window.location.pathname}`,
        page_referrer: '',
        page_title: 'Winnebago',
      };
      window.gtag('set', settings);
      window.gtag('js', new Date());
      window.gtag('config', MEASUREMENT_ID, settings);
      configured = true;
    }
  }

  function activateAnalytics() {
    if (!analyticsAllowed()) return;
    syncPersona();
    window[`ga-disable-${MEASUREMENT_ID}`] = false;
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    configureAnalytics();
    if (!pageViewSent) {
      window.gtag('event', 'page_view', eventFields());
      pageViewSent = true;
      notifyAnalytics('page_view_queued');
    }
    sendClassificationEvent();
  }

  function startAnalytics() {
    if (!analyticsAllowed()) {
      stopAnalytics();
      return;
    }
    if (loaded) {
      activateAnalytics();
      return;
    }
    if (loading) return;
    loading = true;
    failed = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // Google distinguishes Arguments commands from data-layer arrays.
      // eslint-disable-next-line prefer-rest-params
      if (analyticsAllowed()) window.dataLayer.push(arguments);
    };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    configureAnalytics();
    const script = node('script');
    script.async = true;
    script.nonce = document.querySelector('script[nonce]')?.nonce || '';
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
    script.addEventListener('load', () => {
      loading = false;
      loaded = true;
      notifyAnalytics('loader_loaded');
      activateAnalytics();
    }, { once: true });
    script.addEventListener('error', () => {
      loading = false;
      failed = true;
      script.remove();
      stopAnalytics(false);
      status.textContent = 'Google Analytics could not load. Your privacy choices are saved.';
      // eslint-disable-next-line no-console
      console.error('Consent-approved Google Analytics failed to load.');
      notifyAnalytics('loader_failed');
    }, { once: true });
    document.head.append(script);
    notifyAnalytics('loader_scheduled');
  }

  function open() {
    if (dialog.open) return;
    controls.filter((control) => control.name !== 'essential')
      .forEach((control) => { control.checked = preferences?.[control.name] === true; });
    returnFocus = document.activeElement;
    dialog.showModal();
    close.focus();
  }

  function commit(functional, analytics) {
    if (!analytics) stopAnalytics();
    const value = {
      version: 1, functional, analytics, savedAt: Date.now(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch (error) {
      preferences = null;
      stopAnalytics();
      applyFunctional();
      notifyPrivacy();
      status.textContent = 'Your choices could not be saved. Optional analytics remains off. Check your browser storage settings and try again.';
      // eslint-disable-next-line no-console
      console.error('Cannot save site preferences.', error);
      return;
    }
    preferences = value;
    status.textContent = '';
    applyFunctional();
    notifyPrivacy();
    startAnalytics();
    dialog.close();
  }

  save.addEventListener('click', () => commit(
    controls.find((control) => control.name === 'functional').checked,
    controls.find((control) => control.name === 'analytics').checked,
  ));
  accept.addEventListener('click', () => commit(true, true));
  close.addEventListener('click', () => {
    if (!getSitePreferences().decided) commit(false, false);
    dialog.close();
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close.click();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button, a[href], input')]
      .filter((element) => !element.disabled && element.tabIndex >= 0
        && element.getClientRects().length);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if ((event.shiftKey && document.activeElement === first)
      || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  dialog.addEventListener('close', () => { returnFocus?.focus(); });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-site-preferences], a[href="#privacy-settings"]');
    if (!trigger) return;
    event.preventDefault();
    open();
  });
  function refreshPreferences() {
    preferences = readPreferences(preferences?.defaultAnalytics === true);
    applyFunctional();
    notifyPrivacy();
    startAnalytics();
  }
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === null) refreshPreferences();
  });
  window.addEventListener('winnebago:persona-change', syncPersona);
  window.addEventListener('popstate', syncPersona);
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    preferences = readPreferences(preferences?.defaultAnalytics === true);
    applyFunctional();
    notifyPrivacy();
    classification.reenter();
    const alreadySent = pageViewSent;
    startAnalytics();
    if (analyticsAllowed() && loaded && alreadySent && successfulSection()) {
      pendingClassificationEvent = true;
      sendClassificationEvent();
    }
  });
  document.addEventListener('click', (event) => {
    if (!analyticsAllowed() || !event.isTrusted
      || event.defaultPrevented || event.button !== 0) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link) return;
    const source = upgradeTrigger(link);
    if (!source) return;
    syncPersona();
    if (lastPersona !== 'owner' || !classification.upgrade(source)) return;
    syncPersona();
    pendingClassificationEvent = !hasNextPageView(event, link);
    sendClassificationEvent();
  });
  const addFooterLink = () => {
    const footer = document.querySelector('footer .footer-legal ul');
    if (!footer || footer.querySelector('[data-site-preferences]')) return;
    const item = node('li');
    const button = node('button', 'site-preferences-reopen', 'Privacy Settings');
    button.type = 'button';
    button.setAttribute('data-site-preferences', '');
    item.append(button);
    footer.append(item);
  };
  addFooterLink();
  const observer = new MutationObserver(addFooterLink);
  const footer = document.querySelector('footer');
  if (footer) observer.observe(footer, { childList: true, subtree: true });
  applyFunctional();
  startAnalytics();
  await loadCSS(`${window.hlx.codeBasePath}/styles/site-preferences.css`);
  floating.hidden = false;
  floating.style.removeProperty('display');
  if (!getSitePreferences().decided) open();
}
