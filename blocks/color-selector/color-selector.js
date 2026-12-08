import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * color-selector: exterior paint / colour picker.
 * Authoring: one row per colour - [swatch image] [colour name] [model image in that colour].
 * With only one image in a row, that image is the model image and the swatch shows the name.
 * Swatches are a single-select button group; the selected colour's image and name are shown.
 * A single colour omits swatches unless the show-single option is authored.
 * @param {Element} block the block element
 */

let uid = 0;

function parseRow(row) {
  const pictures = [...row.querySelectorAll('picture')];
  const nameCell = [...row.children].find((cell) => !cell.querySelector('picture') && cell.textContent.trim());
  const name = (nameCell || row).textContent.replace(/\s+/g, ' ').trim();
  if (!pictures.length && !name) return null;
  return {
    swatch: pictures.length > 1 ? pictures[0] : null,
    image: pictures.length ? pictures[pictures.length - 1] : null,
    name,
  };
}

function optimize(picture, width) {
  const img = picture?.querySelector('img');
  if (!img) return picture;
  const url = new URL(img.src, window.location.href);
  if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return picture;
  return createOptimizedPicture(img.src, img.alt, false, [{ width }]);
}

export default function decorate(block) {
  uid += 1;
  const colors = [...block.children].map(parseRow).filter(Boolean);
  const stage = document.createElement('div');
  stage.className = 'color-selector-stage';
  const label = document.createElement(block.classList.contains('heading') ? 'h4' : 'p');
  label.className = 'color-selector-name';
  label.setAttribute('aria-live', 'polite');

  const swatches = document.createElement('div');
  swatches.className = 'color-selector-swatches';
  swatches.setAttribute('role', 'group');
  swatches.setAttribute('aria-label', 'Choose a colour');

  const select = (index) => {
    [...stage.children].forEach((el, i) => { el.hidden = i !== index; });
    [...swatches.children].forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
    label.textContent = colors[index].name;
  };

  colors.forEach((color, i) => {
    const view = document.createElement('div');
    view.className = 'color-selector-view';
    view.id = `color-selector-${uid}-${i}`;
    if (color.image) view.append(optimize(color.image, '1200'));
    stage.append(view);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'color-selector-swatch';
    button.setAttribute('aria-controls', view.id);
    button.setAttribute('aria-label', color.name || `Colour ${i + 1}`);
    if (color.swatch) button.append(optimize(color.swatch, '100'));
    else {
      const text = document.createElement('span');
      text.className = 'color-selector-swatch-label';
      text.textContent = color.name;
      button.append(text);
    }
    button.addEventListener('click', () => select(i));
    swatches.append(button);
  });

  block.replaceChildren(stage, label);
  if (colors.length > 1 || (colors.length === 1 && block.classList.contains('show-single'))) block.append(swatches);
  else block.classList.add('color-selector-single');
  if (colors.length) select(0);
}
