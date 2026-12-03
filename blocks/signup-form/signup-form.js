/*
 * signup-form: newsletter / updates signup panel.
 * Two columns: intro (heading + text) and form.
 * Authoring uses the same row types as web-form:
 *   - single-cell rows BEFORE the first field row form the intro column
 *   - field rows: Label (trailing * = required) | type [half] | options
 *   - single-cell rows after the first field (consent text, privacy link)
 *     stay inside the form in authored order
 *   - config rows: Action (endpoint URL) | Submit | Success | Error
 * With no field rows, defaults to First Name*, Last Name* (half) and Email*.
 * Without an Action URL the form shows a "not connected" message.
 */
import { parseRows, buildForm } from '../web-form/web-form.js';

const DEFAULT_FIELDS = [
  {
    kind: 'field', label: 'First Name', required: true, type: 'text', half: true, extra: '',
  },
  {
    kind: 'field', label: 'Last Name', required: true, type: 'text', half: true, extra: '',
  },
  {
    kind: 'field', label: 'Email', required: true, type: 'email', half: false, extra: '',
  },
];

export default function decorate(block) {
  const { config, rows } = parseRows(block);
  const firstField = rows.findIndex((r) => r.kind === 'field');
  const intro = firstField < 0 ? rows.filter((r) => r.kind === 'content') : rows.slice(0, firstField);
  let formRows = firstField < 0 ? [] : rows.slice(firstField);
  if (firstField < 0) formRows = [...DEFAULT_FIELDS];

  const introEl = document.createElement('div');
  introEl.className = 'signup-form-intro';
  intro.forEach((r) => introEl.append(...r.cell.childNodes));

  const body = document.createElement('div');
  body.className = 'signup-form-body';
  body.append(buildForm({ config: { submit: 'Sign Up', ...config }, rows: formRows }, 'signup-form'));

  block.replaceChildren(...(intro.length ? [introEl] : []), body);
}
