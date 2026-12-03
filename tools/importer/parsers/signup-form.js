/* eslint-disable */
/* global WebImporter */

/**
 * signup-form parser.
 * Block contract (blocks/signup-form/README.md, row format from web-form):
 *  - single-cell rows before the first field: intro column (heading + text)
 *  - field rows: Label (trailing * = required) | type [half] | options/default
 *  - single-cell rows after the first field: consent text / privacy link
 *  - config rows: Action | Submit | Success | Error
 * Source: DynamicWeb custom form (form[data-custom-form]). Its action
 * (/Admin/Public/404.aspx) is a platform endpoint, not a usable submission
 * URL, so no Action row is written (the block shows "not connected").
 * System / anti-spam inputs (FormPID, FormCH1_*, hashed honeypots, ...) and
 * tracking hidden inputs are dropped.
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

function richCopy(el, document) {
  const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : 'p';
  const n = document.createElement(tag);
  if (tag === 'p') {
    n.innerHTML = el.innerHTML;
    n.querySelectorAll('span').forEach((s) => s.replaceWith(...s.childNodes));
    n.querySelectorAll('[style],[class],[target]').forEach((x) => {
      x.removeAttribute('style'); x.removeAttribute('class'); x.removeAttribute('target');
    });
    n.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
  } else {
    // keep authored line breaks in headings as a space
    n.textContent = cleanText(el);
  }
  return n;
}

function fieldType(input) {
  const tag = input.tagName.toLowerCase();
  if (tag === 'textarea') return 'textarea';
  if (tag === 'select') return 'select';
  const type = (input.getAttribute('type') || 'text').toLowerCase();
  const hint = `${input.getAttribute('name') || ''} ${input.getAttribute('title') || ''} ${input.getAttribute('placeholder') || ''}`;
  if (type === 'email' || /e-?mail/i.test(hint)) return 'email';
  if (type === 'tel' || /phone/i.test(hint)) return 'tel';
  if (['number', 'checkbox', 'date', 'url'].includes(type)) return type;
  return 'text';
}

function isHoneypot(input) {
  const style = (input.getAttribute('style') || '').replace(/\s/g, '');
  return /display:none/i.test(style) || /anti-spam/i.test(input.getAttribute('aria-label') || '');
}

export default function parse(element, { document }) {
  const cells = [];
  const form = element.matches('form') ? element : element.querySelector('form');
  const root = form || element;

  let seenField = false;
  const walk = (node) => {
    Array.from(node.children).forEach((el) => {
      const tag = el.tagName;
      if (/^H[1-6]$/.test(tag) || tag === 'P') {
        if (el.closest('.form__validation-error-title, .field-error')) return;
        if (cleanText(el)) cells.push([richCopy(el, document)]);
        return;
      }
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
        const type = (el.getAttribute('type') || '').toLowerCase();
        if (type === 'hidden' || type === 'submit' || type === 'button' || isHoneypot(el)) return;
        const id = el.getAttribute('id');
        const labelEl = id ? root.querySelector(`label[for="${id}"]`) : null;
        let label = cleanText(labelEl) || (el.getAttribute('placeholder') || '').trim()
          || (el.getAttribute('title') || '').trim() || (el.getAttribute('name') || '').trim();
        label = label.replace(/\s*\*\s*$/, '');
        if (!label || /anti\s*spam/i.test(label)) return;
        const required = el.hasAttribute('required') && el.getAttribute('required') !== 'false';
        const ftype = fieldType(el);
        const row = [`${label}${required ? '*' : ''}`, ftype];
        if (ftype === 'select') {
          const opts = Array.from(el.querySelectorAll('option'))
            .filter((o) => o.getAttribute('value'))
            .map((o) => cleanText(o)).filter(Boolean);
          row.push(opts.join(', '));
        }
        cells.push(row);
        seenField = true;
        return;
      }
      if (tag === 'LABEL' || tag === 'BUTTON' || el.matches('.field-error, .form__validation-error-title')) return;
      walk(el);
    });
  };
  walk(root);

  // field rows must not be the very first: intro stays above them (already ordered)
  const submit = root.querySelector('button[type="submit"], input[type="submit"]');
  const submitText = submit ? (cleanText(submit) || (submit.getAttribute('value') || '').trim()) : '';
  if (submitText) cells.push(['Submit', submitText]);

  const errTitle = element.querySelector('.form__validation-error-title');
  if (errTitle && cleanText(errTitle)) {
    const parts = Array.from(errTitle.querySelectorAll('h1, h2, h3, h4, p')).map(cleanText).filter(Boolean);
    cells.push(['Error', parts.join('. ') || cleanText(errTitle)]);
  }

  if (!seenField && !cells.length) cells.push(['']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'signup-form', cells });
  element.replaceWith(block);
}
