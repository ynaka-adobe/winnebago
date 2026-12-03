/*
 * model-filters: authorable filter chips for the RV finder.
 * Each row is one chip. Cells (any order):
 *   - optional icon/image (picture or :icon:)
 *   - label; if the label is a link the chip is a plain link
 *   - optional filter value (plain text); defaults to the label
 * Toggle chips (no link) set aria-pressed and dispatch a bubbling
 * `model-filters:change` CustomEvent with { value, pressed, active[] }.
 */
function toValue(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function decorate(block) {
  const list = document.createElement('ul');
  list.className = 'model-filters-list';
  const multi = !block.classList.contains('single');

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const iconCell = cells.find((c) => c.querySelector('picture, img, .icon'));
    const textCells = cells.filter((c) => c !== iconCell && c.textContent.trim());
    const labelCell = textCells[0];
    if (!labelCell && !iconCell) return;
    const valueCell = textCells[1];

    const li = document.createElement('li');
    li.className = 'model-filters-item';
    const link = labelCell ? labelCell.querySelector('a') : null;
    const label = labelCell ? labelCell.textContent.trim() : '';

    let chip;
    if (link) {
      chip = document.createElement('a');
      chip.href = link.href;
      if (link.title) chip.title = link.title;
    } else {
      chip = document.createElement('button');
      chip.type = 'button';
      chip.setAttribute('aria-pressed', 'false');
      chip.dataset.value = toValue(valueCell ? valueCell.textContent : label);
    }
    chip.className = 'model-filters-chip';

    // icon sits beside the chip (decorative); the chip stretches over the whole tile
    if (iconCell) {
      const icon = document.createElement('span');
      icon.className = 'model-filters-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.append(iconCell.querySelector('picture, .icon, img'));
      li.append(icon);
      const alt = icon.querySelector('img')?.alt;
      if (!label && alt) chip.setAttribute('aria-label', alt);
    }
    const text = document.createElement('span');
    text.className = 'model-filters-label';
    text.textContent = label;
    chip.append(text);

    li.append(chip);
    list.append(li);
  });

  list.addEventListener('click', (e) => {
    const chip = e.target.closest('button.model-filters-chip');
    if (!chip) return;
    const pressed = chip.getAttribute('aria-pressed') !== 'true';
    if (!multi) {
      list.querySelectorAll('button.model-filters-chip').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    }
    chip.setAttribute('aria-pressed', String(pressed));
    const active = [...list.querySelectorAll('button.model-filters-chip[aria-pressed="true"]')]
      .map((b) => b.dataset.value);
    block.dispatchEvent(new CustomEvent('model-filters:change', {
      bubbles: true,
      detail: { value: chip.dataset.value, pressed, active },
    }));
  });

  block.replaceChildren(list);
}
