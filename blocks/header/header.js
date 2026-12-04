// media query match that indicates desktop width
const isDesktop = window.matchMedia('(width >= 1200px)');

const ICONS = {
  search: '<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><path fill="currentColor" d="M508.5 481.6l-129-129c-2.3-2.3-5.3-3.5-8.5-3.5h-10.3C395 312 416 262.5 416 208 416 93.1 322.9 0 208 0S0 93.1 0 208s93.1 208 208 208c54.5 0 104-21 141.1-55.2V371c0 3.2 1.3 6.2 3.5 8.5l129 129c4.7 4.7 12.3 4.7 17 0l9.9-9.9c4.7-4.7 4.7-12.3 0-17zM208 384c-97.3 0-176-78.7-176-176S110.7 32 208 32s176 78.7 176 176-78.7 176-176 176z"/></svg>',
  close: '<svg viewBox="0 0 320 512" aria-hidden="true" focusable="false"><path fill="currentColor" d="M193.94 256L296.5 153.44l21.15-21.15c3.12-3.12 3.12-8.19 0-11.31l-22.63-22.63c-3.12-3.12-8.19-3.12-11.31 0L160 222.06 36.29 98.34c-3.12-3.12-8.19-3.12-11.31 0L2.34 120.97c-3.12 3.12-3.12 8.19 0 11.31L126.06 256 2.34 379.71c-3.12 3.12-3.12 8.19 0 11.31l22.63 22.63c3.12 3.12 8.19 3.12 11.31 0L160 289.94 262.56 392.5l21.15 21.15c3.12 3.12 8.19 3.12 11.31 0l22.63-22.63c3.12-3.12 3.12-8.19 0-11.31L193.94 256z"/></svg>',
  chevronRight: '<svg viewBox="0 0 320 512" aria-hidden="true" focusable="false"><path fill="currentColor" d="M285.48 272.97L91.13 467.31c-9.37 9.37-24.57 9.37-33.94 0l-22.67-22.67c-9.36-9.36-9.37-24.52-.04-33.9L188.51 256 34.48 101.26c-9.33-9.38-9.32-24.54.04-33.9l22.67-22.67c9.37-9.37 24.57-9.37 33.94 0l194.35 194.34c9.37 9.37 9.37 24.57 0 33.94z"/></svg>',
  chevronLeft: '<svg viewBox="0 0 320 512" aria-hidden="true" focusable="false"><path fill="currentColor" d="M34.52 239.03L228.87 44.69c9.37-9.37 24.57-9.37 33.94 0l22.67 22.67c9.36 9.36 9.37 24.52.04 33.9L131.49 256l154.02 154.75c9.34 9.38 9.32 24.54-.04 33.9l-22.67 22.67c-9.37 9.37-24.57 9.37-33.94 0L34.52 272.97c-9.37-9.37-9.37-24.57 0-33.94z"/></svg>',
};

/**
 * Fetches the nav fragment. Metadata-independent dual fetch:
 * /nav.plain.html (DA/EDS) first, then /content/nav.plain.html (file-based preview).
 * @returns {Promise<Element|null>} container holding the fragment sections
 */
async function fetchNav() {
  let resp = await fetch('/nav.plain.html');
  if (!resp.ok) resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  // resolve relative media against the fragment URL, not the current page
  doc.querySelectorAll('img[src]').forEach((img) => {
    img.setAttribute('src', new URL(img.getAttribute('src'), resp.url).href);
  });
  doc.querySelectorAll('source[srcset]').forEach((source) => {
    source.setAttribute('srcset', new URL(source.getAttribute('srcset'), resp.url).href);
  });
  // Document Authoring serves the nav with each list item's content wrapped in <p> and each
  // image as a <picture>. Normalize to the authored shape (li > a / img) the menu builder reads.
  doc.querySelectorAll('picture').forEach((picture) => {
    const img = picture.querySelector('img');
    if (img) picture.replaceWith(img);
  });
  doc.querySelectorAll('li > p').forEach((p) => p.replaceWith(...p.childNodes));
  return doc.body;
}

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  children.filter(Boolean).forEach((child) => node.append(child));
  return node;
}

function iconSpan(name, className) {
  const span = el('span', className);
  span.innerHTML = ICONS[name];
  return span;
}

/** direct text of a list item (ignores nested lists, links and images) */
function ownText(li) {
  return [...li.childNodes]
    .filter((n) => n.nodeType === Node.TEXT_NODE || (n.nodeType === Node.ELEMENT_NODE && ['STRONG', 'EM', 'SPAN', 'P'].includes(n.tagName)))
    .map((n) => n.textContent)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function directImg(li) {
  return [...li.children].map((c) => (c.tagName === 'IMG' ? c : c.querySelector?.(':scope > img'))).find(Boolean)
    || li.querySelector(':scope > picture img');
}

/**
 * Builds a link entry. An image next to the link becomes the item's preview image
 * (used by the featured area on desktop).
 */
function buildItemLink(li) {
  const a = li.querySelector(':scope > a');
  const link = el('a', 'nav-link');
  link.href = a.href;
  if (a.target) link.target = a.target;
  link.textContent = a.textContent.trim();
  link.append(iconSpan('chevronRight', 'nav-link-chevron'));
  const preview = directImg(li);
  if (preview) {
    preview.classList.add('nav-link-preview');
    preview.loading = 'lazy';
    link.dataset.preview = preview.src;
    link.dataset.previewAlt = preview.alt || link.textContent;
    return el('div', 'nav-item', link, preview);
  }
  return el('div', 'nav-item', link);
}

/**
 * Builds one column group (heading + links, or heading + sub-columns)
 * @param {Element} li group list item from the fragment
 */
function buildGroup(li) {
  const group = el('div', 'nav-group');
  const icon = directImg(li);
  const title = el('div', 'nav-group-title');
  if (icon) {
    icon.classList.add('nav-group-icon');
    title.append(icon);
  }
  const titleLink = li.querySelector(':scope > a');
  const label = el(titleLink ? 'a' : 'span', 'nav-group-label');
  if (titleLink) label.href = titleLink.href;
  label.textContent = titleLink ? titleLink.textContent.trim() : ownText(li);
  title.append(label);
  group.append(title);

  const list = li.querySelector(':scope > ul');
  const body = el('div', 'nav-group-body');
  if (list) {
    const items = [...list.children];
    const hasSubColumns = items.some((item) => item.querySelector(':scope > ul'));
    if (hasSubColumns) {
      body.classList.add('nav-group-body-columns');
      let column = null;
      items.forEach((item) => {
        const head = item.querySelector(':scope > a');
        const sub = el('div', 'nav-subgroup');
        const subTitle = el('a', 'nav-subgroup-title');
        subTitle.href = head.href;
        subTitle.textContent = head.textContent.trim();
        sub.append(subTitle);
        subTitle.append(iconSpan('chevronRight', 'nav-subgroup-chevron'));
        const subList = item.querySelector(':scope > ul');
        if (subList) {
          // mobile: the sub-group title drills into a third-level panel
          const back = el('button', 'nav-subgroup-back', iconSpan('chevronLeft', 'nav-subgroup-back-icon'), el('span', 'nav-subgroup-back-label', subTitle.textContent));
          back.type = 'button';
          back.addEventListener('click', () => sub.classList.remove('is-drilled'));
          const subItems = el('div', 'nav-subgroup-items', back);
          [...subList.children].forEach((s) => subItems.append(buildItemLink(s)));
          sub.append(subItems);
          subTitle.addEventListener('click', (e) => {
            if (isDesktop.matches) return;
            e.preventDefault();
            sub.classList.add('is-drilled');
          });
        }
        // sub-groups without items stack under the previous column (source layout)
        if (!subList && column) {
          column.append(sub);
        } else {
          column = el('div', 'nav-subgroup-column', sub);
          body.append(column);
        }
      });
    } else {
      items.forEach((item) => body.append(buildItemLink(item)));
    }
  }
  group.append(body);
  return group;
}

/**
 * Collects promo cards from the promo section, keyed by heading text.
 * Each card: heading, image, description, button link, optional extra links.
 */
function collectPromos(section) {
  const promos = new Map();
  if (!section) return promos;
  let current = null;
  [...section.children].forEach((child) => {
    if (/^H[1-6]$/.test(child.tagName)) {
      current = { key: child.textContent.trim().toLowerCase(), nodes: [] };
      promos.set(current.key, current);
    } else if (current) {
      current.nodes.push(child);
    }
  });
  return promos;
}

function buildPromo(promo) {
  const wrapper = el('div', 'nav-promo');
  const card = el('div', 'nav-promo-card');
  const body = el('div', 'nav-promo-body');
  const links = el('div', 'nav-promo-links');
  promo.nodes.forEach((node) => {
    const img = node.querySelector('img');
    const strongLink = node.querySelector('strong > a, b > a');
    if (img && !node.textContent.trim()) {
      img.classList.add('nav-promo-image');
      card.prepend(img);
    } else if (strongLink) {
      const btn = el('a', 'nav-promo-button');
      btn.href = strongLink.href;
      btn.textContent = strongLink.textContent.trim();
      body.append(btn);
    } else if (node.tagName === 'UL') {
      node.querySelectorAll('li').forEach((li) => {
        const a = li.querySelector('a');
        if (!a) return;
        const link = el('a', 'nav-promo-link');
        link.href = a.href;
        const image = li.querySelector('img');
        if (image) {
          // small leading icon (shown in the mobile list only, as on the source)
          image.classList.add('nav-promo-link-image');
          link.append(image);
        }
        const text = el('span', 'nav-promo-link-label', a.textContent.trim());
        link.append(text, iconSpan('chevronRight', 'nav-promo-link-icon'));
        links.append(link);
      });
    } else if (node.textContent.trim()) {
      body.append(el('p', 'nav-promo-text', node.textContent.trim()));
    }
  });
  card.append(body);
  wrapper.append(card);
  if (links.children.length) wrapper.append(links);
  return wrapper;
}

function closeSearch(nav) {
  nav.classList.remove('search-open');
  const toggle = nav.querySelector('.nav-search-toggle');
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
}

function resetFeatured(panel) {
  const featured = panel.querySelector('.nav-featured');
  if (featured) featured.classList.remove('is-active');
  panel.querySelectorAll('.nav-link.is-previewed').forEach((l) => l.classList.remove('is-previewed'));
}

function closePanels(nav) {
  nav.querySelectorAll('.nav-menu > .nav-menu-item.is-open').forEach((item) => {
    item.classList.remove('is-open');
    item.querySelector(':scope > .nav-menu-link').setAttribute('aria-expanded', 'false');
    resetFeatured(item.querySelector('.nav-panel'));
  });
  nav.classList.remove('panel-open');
}

function openPanel(nav, item) {
  closePanels(nav);
  closeSearch(nav);
  item.classList.add('is-open');
  item.querySelector(':scope > .nav-menu-link').setAttribute('aria-expanded', 'true');
  nav.classList.add('panel-open');
}

function toggleMenu(nav, forceExpanded = null) {
  const expanded = forceExpanded !== null ? !forceExpanded : nav.getAttribute('aria-expanded') === 'true';
  const button = nav.querySelector('.nav-hamburger button');
  nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  button.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  button.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  document.body.style.overflowY = (!expanded && !isDesktop.matches) ? 'hidden' : '';
  if (expanded) {
    nav.querySelectorAll('.is-drilled').forEach((n) => n.classList.remove('is-drilled'));
    closePanels(nav);
  }
}

/** Builds the search control (icon toggle + expanding form) from the search link */
function buildSearch(link) {
  const wrapper = el('div', 'nav-search');
  const toggle = el('button', 'nav-search-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-label', link.textContent.trim() || 'Search');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.append(iconSpan('search', 'nav-search-icon'), iconSpan('close', 'nav-search-close'));

  const form = el('form', 'nav-search-form');
  form.action = new URL(link.href).pathname;
  form.method = 'get';
  form.setAttribute('role', 'search');
  const label = el('label', 'nav-sr-only', link.textContent.trim() || 'Search');
  label.htmlFor = 'nav-search-input';
  const input = el('input', 'nav-search-input');
  input.type = 'search';
  input.id = 'nav-search-input';
  input.name = 'userInput';
  input.placeholder = link.title || '';
  input.autocomplete = 'off';
  const submit = el('button', 'nav-search-submit');
  submit.type = 'submit';
  submit.setAttribute('aria-label', link.textContent.trim() || 'Search');
  submit.append(el('span', 'nav-search-submit-label', link.textContent.trim()), iconSpan('search', 'nav-search-submit-icon'));
  form.append(label, input, submit);
  wrapper.append(toggle, form);
  return wrapper;
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNav();
  block.textContent = '';
  if (!fragment) return;

  const sections = [...fragment.children].filter((c) => c.tagName === 'DIV');
  const brandSection = sections[0];
  const menuSection = sections.find((s) => s.querySelector(':scope > ul > li > ul'));
  const known = [brandSection, menuSection];
  const promoSection = sections.find((s) => !known.includes(s) && s.querySelector(':scope > h1, :scope > h2, :scope > h3'));
  known.push(promoSection);
  const toolsSection = sections.filter((s) => !known.includes(s)).pop();

  const nav = el('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main navigation');

  // brand
  const brand = el('div', 'nav-brand');
  const brandLink = brandSection?.querySelector('a');
  if (brandLink) {
    const a = el('a', 'nav-brand-link');
    a.href = brandLink.href;
    const logo = brandLink.querySelector('img');
    if (logo) {
      logo.loading = 'eager';
      a.append(logo);
      a.setAttribute('aria-label', logo.alt || 'Home');
    } else {
      a.textContent = brandLink.textContent;
    }
    brand.append(a);
  }

  // sections + mega menus
  const promos = collectPromos(promoSection);
  const navSections = el('div', 'nav-sections');
  const menu = el('ul', 'nav-menu');
  [...(menuSection?.querySelector(':scope > ul')?.children || [])].forEach((li, i) => {
    const source = li.querySelector(':scope > a');
    const item = el('li', 'nav-menu-item');
    const link = el('a', 'nav-menu-link');
    link.href = source.href;
    link.textContent = source.textContent.trim();
    const chevron = iconSpan('chevronRight', 'nav-menu-chevron');
    link.append(chevron);
    item.append(link);

    const groupsList = li.querySelector(':scope > ul');
    if (groupsList) {
      const panelId = `nav-panel-${i}`;
      link.setAttribute('aria-expanded', 'false');
      link.setAttribute('aria-controls', panelId);
      link.setAttribute('role', 'button');
      const panel = el('div', 'nav-panel');
      panel.id = panelId;
      const back = el('button', 'nav-panel-back', iconSpan('chevronLeft', 'nav-panel-back-icon'), el('span', 'nav-panel-back-label', link.textContent));
      back.type = 'button';
      const inner = el('div', 'nav-panel-inner');
      [...groupsList.children].forEach((g) => inner.append(buildGroup(g)));
      const promo = promos.get(link.textContent.trim().toLowerCase());
      const hasPreviews = !!inner.querySelector('[data-preview]');
      if (promo) {
        const promoEl = buildPromo(promo);
        if (hasPreviews) {
          const featured = el('div', 'nav-featured');
          const featuredImg = el('img', 'nav-featured-image');
          featuredImg.alt = '';
          featured.append(featuredImg);
          promoEl.querySelector('.nav-promo-card').after(featured);
        }
        inner.append(promoEl);
      }
      panel.classList.add(hasPreviews ? 'nav-panel-featured' : 'nav-panel-columns');
      panel.append(back, inner);
      item.append(panel);
      item.classList.add('nav-drop');

      link.addEventListener('click', (e) => {
        e.preventDefault();
        if (isDesktop.matches) {
          if (item.classList.contains('is-open')) closePanels(nav);
          else openPanel(nav, item);
        } else {
          navSections.classList.add('is-drilled');
          item.classList.add('is-drilled');
          openPanel(nav, item);
        }
      });
      back.addEventListener('click', () => {
        item.querySelectorAll('.is-drilled').forEach((n) => n.classList.remove('is-drilled'));
        item.classList.remove('is-drilled');
        navSections.classList.remove('is-drilled');
        closePanels(nav);
      });

      // featured area: hovering an item with a preview image swaps the featured image
      if (hasPreviews) {
        const featured = panel.querySelector('.nav-featured');
        const featuredImg = featured?.querySelector('img');
        panel.querySelectorAll('[data-preview]').forEach((previewLink) => {
          previewLink.addEventListener('mouseenter', () => {
            if (!isDesktop.matches || !featured) return;
            featuredImg.src = previewLink.dataset.preview;
            featuredImg.alt = previewLink.dataset.previewAlt;
            panel.querySelectorAll('.nav-link.is-previewed').forEach((l) => l.classList.remove('is-previewed'));
            previewLink.classList.add('is-previewed');
            featured.classList.add('is-active');
          });
        });
      }
    }
    menu.append(item);
  });
  navSections.append(menu);

  // tools: CTA + search
  const tools = el('div', 'nav-tools');
  const toolLinks = [...(toolsSection?.querySelectorAll('a') || [])];
  const searchLink = toolLinks.find((a) => /search/i.test(a.getAttribute('href') || ''));
  toolLinks.filter((a) => a !== searchLink).forEach((a) => {
    const cta = el('a', 'nav-cta');
    cta.href = a.href;
    const icon = a.querySelector('img');
    if (icon) {
      icon.classList.add('nav-cta-icon');
      cta.append(icon);
    }
    cta.append(el('span', 'nav-cta-label', a.textContent.trim()));
    tools.append(cta);
  });
  // mobile drawer copy of the CTA (source shows it as a pill button under the menu)
  tools.querySelectorAll('.nav-cta').forEach((cta) => {
    const mobileCta = el('a', 'nav-drawer-cta', cta.querySelector('.nav-cta-label').textContent);
    mobileCta.href = cta.href;
    navSections.append(mobileCta);
  });
  if (searchLink) {
    const search = buildSearch(searchLink);
    tools.append(search);
    // mobile drawer search form (always visible at the top of the drawer)
    const drawerSearch = buildSearch(searchLink).querySelector('form');
    drawerSearch.classList.add('nav-drawer-search');
    drawerSearch.querySelector('input').id = 'nav-drawer-search-input';
    drawerSearch.querySelector('label').htmlFor = 'nav-drawer-search-input';
    navSections.prepend(drawerSearch);
    search.querySelector('.nav-search-toggle').addEventListener('click', () => {
      const open = !nav.classList.contains('search-open');
      closePanels(nav);
      nav.classList.toggle('search-open', open);
      search.querySelector('.nav-search-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) search.querySelector('input').focus();
    });
  }

  // hamburger (mobile)
  const hamburger = el('div', 'nav-hamburger');
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-expanded="false" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.querySelector('button').addEventListener('click', () => toggleMenu(nav));

  nav.append(brand, navSections, tools, hamburger);
  nav.setAttribute('aria-expanded', 'false');

  const overlay = el('div', 'nav-overlay');
  overlay.addEventListener('click', () => closePanels(nav));

  const navWrapper = el('div', 'nav-wrapper', nav, overlay);
  block.append(navWrapper);

  // close on escape / outside click
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    if (nav.classList.contains('search-open')) closeSearch(nav);
    else if (nav.classList.contains('panel-open') && isDesktop.matches) closePanels(nav);
    else if (!isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') toggleMenu(nav, false);
  });
  document.addEventListener('click', (e) => {
    if (!isDesktop.matches) return;
    if (!navWrapper.contains(e.target)) {
      closePanels(nav);
      closeSearch(nav);
    }
  });

  // viewport resize: reset mobile/desktop state when crossing the breakpoint
  isDesktop.addEventListener('change', () => {
    closePanels(nav);
    closeSearch(nav);
    nav.querySelectorAll('.is-drilled').forEach((n) => n.classList.remove('is-drilled'));
    toggleMenu(nav, false);
    document.body.style.overflowY = '';
  });
}
