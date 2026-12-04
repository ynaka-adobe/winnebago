import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * decor-selector: interior decor picker.
 * Authoring: one row per decor -
 *   [thumbnail image] [decor name, optional second line] [interior image] [material swatches]
 * Material swatches: a list whose items hold an image and an optional caption
 * ("Fabric", "Countertop"), or image paragraphs each followed by a caption paragraph.
 * The decor list is a single-select button group; the selected decor's interior image
 * and swatch strip are shown beside it.
 * @param {Element} block the block element
 */

let uid = 0;

function optimize(picture, width) {
  const img = picture?.querySelector('img');
  if (!img) return picture;
  const url = new URL(img.src, window.location.href);
  if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return picture;
  return createOptimizedPicture(img.src, img.alt, false, [{ width }]);
}

function parseSwatches(cell) {
  if (!cell) return [];
  const items = [...cell.querySelectorAll('li')];
  if (items.length) {
    return items.map((li) => ({
      picture: li.querySelector('picture'),
      caption: li.textContent.replace(/\s+/g, ' ').trim(),
    })).filter((s) => s.picture);
  }
  const swatches = [];
  [...cell.children].forEach((el) => {
    const picture = el.querySelector('picture') || (el.tagName === 'PICTURE' ? el : null);
    if (picture) swatches.push({ picture, caption: el.textContent.replace(/\s+/g, ' ').trim() });
    else if (swatches.length && el.textContent.trim() && !swatches[swatches.length - 1].caption) {
      swatches[swatches.length - 1].caption = el.textContent.replace(/\s+/g, ' ').trim();
    }
  });
  return swatches;
}

function parseRow(row) {
  const cells = [...row.children];
  const thumbCell = cells.find((c) => c.querySelector('picture') && !c.textContent.trim());
  const nameCell = cells.find((c) => !c.querySelector('picture') && c.textContent.trim());
  const rest = cells.filter((c) => c !== thumbCell && c !== nameCell);
  const imageCell = rest.find((c) => c.querySelector('picture'));
  const swatchCell = rest.find((c) => c !== imageCell && c.querySelector('picture'));
  if (!nameCell && !imageCell) return null;
  const lines = nameCell
    ? [...nameCell.querySelectorAll('p, h2, h3, h4, h5, h6')].map((el) => el.textContent.trim()).filter(Boolean)
    : [];
  if (nameCell && !lines.length) lines.push(nameCell.textContent.trim());
  return {
    thumb: thumbCell?.querySelector('picture'),
    name: lines[0] || '',
    detail: lines.slice(1).join(' '),
    image: imageCell?.querySelector('picture'),
    swatches: parseSwatches(swatchCell),
  };
}

export default function decorate(block) {
  uid += 1;
  const decors = [...block.children].map(parseRow).filter(Boolean);

  const options = document.createElement('div');
  options.className = 'decor-selector-options';
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', 'Choose a decor');

  const views = document.createElement('div');
  views.className = 'decor-selector-views';

  // name of the selected decor, shown under the image on small screens
  // (the option list collapses to thumbnails there)
  const current = document.createElement('div');
  current.className = 'decor-selector-current';
  current.setAttribute('aria-hidden', 'true');

  const select = (index) => {
    [...views.querySelectorAll('.decor-selector-view')].forEach((view, i) => { view.hidden = i !== index; });
    [...options.children].forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
    current.textContent = decors[index]?.name || '';
  };

  decors.forEach((decor, i) => {
    const view = document.createElement('div');
    view.className = 'decor-selector-view';
    view.id = `decor-selector-${uid}-${i}`;
    if (decor.image) {
      const media = document.createElement('div');
      media.className = 'decor-selector-image';
      media.append(optimize(decor.image, '1200'));
      view.append(media);
    }
    if (decor.swatches.length) {
      const list = document.createElement('ul');
      list.className = 'decor-selector-swatches';
      decor.swatches.forEach((swatch) => {
        const li = document.createElement('li');
        li.className = 'decor-selector-swatch';
        li.append(optimize(swatch.picture, '300'));
        if (swatch.caption) {
          const caption = document.createElement('span');
          caption.className = 'decor-selector-swatch-caption';
          caption.textContent = swatch.caption;
          li.append(caption);
        }
        list.append(li);
      });
      view.append(list);
    }
    views.append(view);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'decor-selector-option';
    button.setAttribute('aria-controls', view.id);
    if (decor.thumb) {
      const thumb = document.createElement('span');
      thumb.className = 'decor-selector-thumb';
      thumb.append(optimize(decor.thumb, '150'));
      button.append(thumb);
    }
    const text = document.createElement('span');
    text.className = 'decor-selector-option-text';
    const name = document.createElement('span');
    name.className = 'decor-selector-option-name';
    name.textContent = decor.name;
    text.append(name);
    if (decor.detail) {
      const detail = document.createElement('span');
      detail.className = 'decor-selector-option-detail';
      detail.textContent = decor.detail;
      text.append(detail);
    }
    button.append(text);
    button.addEventListener('click', () => select(i));
    options.append(button);
  });

  views.append(current);
  block.replaceChildren(options, views);
  if (decors.length) select(0);
}
