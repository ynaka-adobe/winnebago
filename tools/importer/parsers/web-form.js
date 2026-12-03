/* eslint-disable */
/* global WebImporter */

/**
 * web-form parser.
 * Block contract (blocks/web-form/README.md):
 *  - field rows: Label (trailing * = required) | type [half] | options/default
 *  - single-cell rich text rows (heading/intro, disclaimer, consent) in order
 *  - config rows: Action | Submit | Success | Error
 * Source: DynamicWeb custom form (form[data-custom-form]) such as the
 * Backcountry "Stay up to date" sign-up (#ElectricPageStayUpToDate).
 *  - Validation copy (.form__validation-error-title "Sorry, there was a
 *    problem...", .field-error "Please review this field") is dropped.
 *  - The form action (/Admin/Public/404.aspx) is a platform endpoint, not a
 *    usable submission URL, so no Action row is written.
 *  - System / anti-spam inputs (FormPID, FormCH1_*, cmd, referer, _sys_*,
 *    hashed honeypots) and empty tracking hidden inputs are dropped; hidden
 *    inputs carrying a fixed lead value (BrandName, ModelName,
 *    EnrollmentSource, IsCommunicationOptIn) are kept as hidden fields.
 */
const ORIGIN = 'https://www.winnebago.com';
const SYSTEM_INPUTS = /^(FormPID|FormID|FormName|cmd|referer|_sys_.*|FormCH\d+_.*)$/i;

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
  const form = element.matches('form') ? element : element.querySelector('form');
  if (!form) return;

  const cells = [];
  const hidden = [];
  const walk = (node) => {
    Array.from(node.children).forEach((el) => {
      if (el.matches('.form__validation-error-title, .field-error')) return;
      const tag = el.tagName;
      if (/^H[1-6]$/.test(tag) || tag === 'P') {
        if (cleanText(el)) cells.push([richCopy(el, document)]);
        return;
      }
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
        const type = (el.getAttribute('type') || '').toLowerCase();
        const name = el.getAttribute('name') || '';
        if (type === 'submit' || type === 'button' || isHoneypot(el)) return;
        if (type === 'hidden') {
          const value = (el.getAttribute('value') || '').trim();
          if (value && name && !SYSTEM_INPUTS.test(name)) hidden.push([name, 'hidden', value]);
          return;
        }
        const id = el.getAttribute('id');
        const labelEl = id ? form.querySelector(`label[for="${id}"]`) : null;
        let label = cleanText(labelEl) || (el.getAttribute('placeholder') || '').trim()
          || (el.getAttribute('title') || '').trim() || name.trim();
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
        return;
      }
      if (tag === 'LABEL' || tag === 'BUTTON' || tag === 'SCRIPT') return;
      walk(el);
    });
  };
  walk(form);
  cells.push(...hidden);

  const submit = form.querySelector('button[type="submit"], input[type="submit"]');
  const submitText = submit ? (cleanText(submit) || (submit.getAttribute('value') || '').trim()) : '';
  if (submitText) cells.push(['Submit', submitText]);

  if (!cells.length) return;

  const block = WebImporter.Blocks.createBlock(document, { name: 'web-form', cells });
  element.replaceWith(block);
}
