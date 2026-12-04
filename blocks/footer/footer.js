/*
 * Footer block.
 * Content comes from the footer fragment (content-first). The fragment is
 * flat: one <div> per section, holding headings, paragraphs, lists, links and
 * images only. This file adds layout classes and builds the form controls.
 *
 * Section roles are detected from content, not from position:
 *   - newsletter: a list of plain-text items (field labels) + a bold
 *     paragraph (submit label) + an italic paragraph (error message)
 *   - menubar: a list of text links + a list of image links (social icons)
 *   - legal: a list of text links only
 *   - copyright: text only
 */

/**
 * Fetches the footer fragment. Metadata-independent: site root first
 * (DA / EDS), then /content (file-based preview).
 * @returns {Promise<{html: string, url: string}|null>}
 */
async function fetchFragment() {
  let resp = await fetch('/footer.plain.html');
  if (!resp.ok) resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) return null;
  return { html: await resp.text(), url: resp.url };
}

/**
 * Resolves relative media URLs against the fragment URL, so images keep
 * working on pages at any depth.
 * @param {Element} root
 * @param {string} baseUrl
 */
function rebaseMedia(root, baseUrl) {
  root.querySelectorAll('img[src], source[srcset]').forEach((media) => {
    const attr = media.hasAttribute('src') ? 'src' : 'srcset';
    const value = media.getAttribute(attr);
    if (!value || /^(https?:|data:|\/)/.test(value)) return;
    media.setAttribute(attr, new URL(value, baseUrl).href);
  });
}

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

const hasImageLinks = (list) => !!list.querySelector('a img, a picture');
const isPlainList = (list) => list.children.length > 0 && !list.querySelector('a, img, picture');

function sectionRole(section) {
  const lists = [...section.querySelectorAll(':scope > ul, :scope > ol')];
  if (lists.some(isPlainList)) return 'newsletter';
  if (lists.some(hasImageLinks)) return 'menubar';
  if (section.querySelector('a')) return 'legal';
  return 'copyright';
}

/**
 * Builds one labelled field. Label text ending in "*" marks it required;
 * a label mentioning e-mail gives an email input.
 */
function buildField(labelText, index, errorText) {
  const required = /\*\s*$/.test(labelText);
  const name = labelText.replace(/\*\s*$/, '').trim();
  const id = `footer-field-${index}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const input = document.createElement('input');
  input.id = id;
  input.name = name.replace(/\s+/g, '');
  input.type = /e-?mail/i.test(name) ? 'email' : 'text';
  input.placeholder = ' ';
  input.autocomplete = input.type === 'email' ? 'email' : 'on';
  input.maxLength = input.type === 'email' ? 150 : 40;
  if (required) input.required = true;
  const label = el('label', '', labelText);
  label.htmlFor = id;
  const error = el('div', 'footer-field-error', errorText);
  error.id = `${id}-error`;
  input.setAttribute('aria-describedby', error.id);
  return el('div', 'footer-field', input, label, error);
}

function validateField(field) {
  const input = field.querySelector('input');
  const valid = input.checkValidity();
  field.classList.toggle('invalid', !valid);
  input.setAttribute('aria-invalid', String(!valid));
  return valid;
}

/**
 * Turns the newsletter section into intro column + form panel.
 * Field labels, button label and error text all come from the fragment.
 */
function buildNewsletter(section) {
  const fieldList = [...section.querySelectorAll(':scope > ul, :scope > ol')].find(isPlainList);
  const panelHeading = section.querySelector(':scope > h3, :scope > h4');
  const paragraphs = [...section.querySelectorAll(':scope > p')];
  const submitP = paragraphs.find((p) => p.querySelector('strong') && !p.querySelector('a'));
  const errorP = paragraphs.find((p) => p.querySelector('em') && !p.querySelector('a'));
  const errorText = errorP ? errorP.textContent.trim() : '';

  const form = el('form', 'footer-form');
  form.noValidate = true;
  const fields = [...fieldList.children]
    .map((li, i) => buildField(li.textContent.trim(), i, errorText));
  form.append(...fields);
  const submit = el('button', 'footer-form-submit', submitP ? submitP.textContent.trim() : '');
  submit.type = 'submit';
  form.append(submit);

  fields.forEach((field) => {
    field.querySelector('input').addEventListener('input', () => {
      if (field.classList.contains('invalid')) validateField(field);
    });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = fields.map(validateField);
    const firstInvalid = fields[results.indexOf(false)];
    if (firstInvalid) {
      firstInvalid.querySelector('input').focus();
      return;
    }
    // no backend is connected; let site code pick the submission up
    form.dispatchEvent(new CustomEvent('footer:newsletter-submit', {
      bubbles: true,
      detail: Object.fromEntries(new FormData(form)),
    }));
  });

  const panel = el('div', 'footer-newsletter-panel');
  if (panelHeading) panel.append(panelHeading);
  panel.append(form);

  [fieldList, submitP, errorP].forEach((n) => n?.remove());
  const intro = el('div', 'footer-newsletter-intro', ...section.childNodes);
  const logo = intro.querySelector('p > a > img, p > a > picture, p > img, p > picture');
  if (logo) logo.closest('p').classList.add('footer-logo');
  section.append(intro, panel);
}

function buildMenubar(section) {
  const lists = [...section.querySelectorAll(':scope > ul, :scope > ol')];
  lists.forEach((list) => {
    if (hasImageLinks(list)) {
      list.classList.add('footer-social-list');
      list.querySelectorAll('a').forEach((a) => {
        const img = a.querySelector('img');
        if (img && img.alt) {
          a.setAttribute('aria-label', img.alt);
          a.title = img.alt;
        }
        a.target = '_blank';
        a.rel = 'noopener';
      });
      section.append(el('div', 'footer-social', list));
    } else {
      list.classList.add('footer-menu');
    }
  });
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFragment();
  block.textContent = '';
  if (!fragment) return;

  const root = document.createElement('div');
  root.innerHTML = fragment.html;
  rebaseMedia(root, fragment.url);

  const sections = [...root.children].filter((s) => s.tagName === 'DIV');
  sections.forEach((section) => {
    const role = sectionRole(section);
    section.classList.add('footer-section', `footer-${role}`);
    if (role === 'newsletter') buildNewsletter(section);
    if (role === 'menubar') buildMenubar(section);
  });

  const wrapper = el('div', 'footer-inner', ...sections);
  block.append(wrapper);
}
