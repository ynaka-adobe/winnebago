/*
 * web-form: generic authorable field form (independent of blocks/form).
 * Row types:
 *   - config row, 2 cells, key in CONFIG_KEYS:
 *       Action  endpoint URL (POST JSON). Without it the form shows a
 *               "not connected" message instead of submitting.
 *       Submit  submit button label (default "Submit")
 *       Success message shown after a successful submit
 *       Error   message shown when submission fails
 *   - field row, 2+ cells: Label (trailing * = required) | type [half]
 *       | options or default value. Types: text, email, tel, number,
 *       textarea, select, checkbox, hidden. "half" puts the field in a
 *       half-width column on wide screens.
 *   - content row, 1 cell: rich text (disclaimer, consent, links) kept in
 *       authored order between the fields.
 */
const CONFIG_KEYS = ['action', 'submit', 'success', 'error'];
const TYPES = ['text', 'email', 'tel', 'number', 'textarea', 'select', 'checkbox', 'hidden', 'date', 'url'];

function toSlug(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function parseRows(block) {
  const config = {};
  const rows = [];
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length) return;
    const key = toSlug(cells[0].textContent);
    if (cells.length >= 2 && CONFIG_KEYS.includes(key)) {
      const link = cells[1].querySelector('a');
      config[key] = (key === 'action' && link ? link.getAttribute('href') : cells[1].textContent).trim();
    } else if (cells.length >= 2 && cells[0].textContent.trim()) {
      const raw = cells[0].textContent.trim();
      const tokens = cells[1].textContent.trim().toLowerCase().split(/[\s,]+/);
      rows.push({
        kind: 'field',
        label: raw.replace(/\s*\*\s*$/, ''),
        required: /\*\s*$/.test(raw),
        type: tokens.find((t) => TYPES.includes(t)) || 'text',
        half: tokens.includes('half'),
        extra: cells[2] ? cells[2].textContent.trim() : '',
      });
    } else if (cells[0].textContent.trim() || cells[0].querySelector('picture')) {
      rows.push({ kind: 'content', cell: cells[0] });
    }
  });
  return { config, rows };
}

function buildField(field, prefix, index) {
  const name = toSlug(field.label) || `field-${index}`;
  const id = `${prefix}-${name}-${index}`;
  const wrap = document.createElement('div');
  wrap.className = `${prefix}-field ${prefix}-field-${field.type}`;
  if (field.half) wrap.classList.add(`${prefix}-field-half`);

  let control;
  if (field.type === 'textarea') {
    control = document.createElement('textarea');
  } else if (field.type === 'select') {
    control = document.createElement('select');
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = field.label + (field.required ? ' *' : '');
    control.append(ph);
    field.extra.split(',').map((o) => o.trim()).filter(Boolean).forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o;
      opt.textContent = o;
      control.append(opt);
    });
  } else {
    control = document.createElement('input');
    control.type = field.type;
    if (field.extra) control.value = field.extra;
  }
  control.name = name;
  control.id = id;
  if (field.required) control.required = true;
  if (field.type === 'email') control.autocomplete = 'email';
  if (field.type === 'hidden') {
    wrap.append(control);
    wrap.hidden = true;
    return wrap;
  }

  const label = document.createElement('label');
  label.setAttribute('for', id);
  label.textContent = field.label + (field.required ? ' *' : '');
  if (['text', 'email', 'tel', 'number', 'textarea', 'url'].includes(field.type)) {
    control.placeholder = label.textContent;
  }
  if (field.type === 'checkbox') wrap.append(control, label);
  else wrap.append(label, control);
  return wrap;
}

/**
 * Builds a <form> from parsed rows.
 * @param {object} parsed result of parseRows
 * @param {string} prefix class prefix (block name)
 * @returns {HTMLFormElement}
 */
export function buildForm({ config, rows }, prefix) {
  const form = document.createElement('form');
  form.className = `${prefix}-form`;
  form.noValidate = false;

  rows.forEach((row, i) => {
    if (row.kind === 'field') {
      form.append(buildField(row, prefix, i));
    } else {
      const content = document.createElement('div');
      content.className = `${prefix}-content`;
      content.append(...row.cell.childNodes);
      form.append(content);
    }
  });

  const actions = document.createElement('div');
  actions.className = `${prefix}-actions`;
  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'button';
  button.textContent = config.submit || 'Submit';
  actions.append(button);
  form.append(actions);

  const status = document.createElement('p');
  status.className = `${prefix}-status`;
  status.setAttribute('aria-live', 'polite');
  form.append(status);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    if (!config.action) {
      status.textContent = 'This form is not connected to a submission endpoint yet.';
      // eslint-disable-next-line no-console
      console.warn(`${prefix}: no Action configured; submission skipped`);
      return;
    }
    button.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const resp = await fetch(new URL(config.action, window.location.href).href, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      });
      if (!resp.ok) throw new Error(`submit ${resp.status}`);
      form.reset();
      status.textContent = config.success || 'Thank you. Your submission has been received.';
      form.classList.add('is-submitted');
    } catch (err) {
      status.textContent = config.error || 'Something went wrong. Please try again.';
    } finally {
      button.disabled = false;
    }
  });

  return form;
}

export default function decorate(block) {
  const parsed = parseRows(block);
  block.replaceChildren(buildForm(parsed, 'web-form'));
}
