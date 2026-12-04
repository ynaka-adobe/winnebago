/* eslint-disable */
/* global WebImporter */

/**
 * color-selector parser.
 * Block contract (blocks/color-selector/README.md): one row per colour,
 * [swatch image | colour name | model image in that colour].
 * Source: div.colorways-selection-wrapper (model / series pages):
 *  - .image-container img#image       -> model image of the selected (first) colour
 *  - .colorSelectionContainer > .colorSelection, one per colour:
 *      style background-image          -> swatch image
 *      class colorSelection-<Name>     -> colour name ("Silver-Lux-" -> "Silver Lux")
 *      onclick changeContent('<model image>', '<Name>', '<message>') -> model image
 *  - h2#colorName / #contentMessage    -> selected colour label (rebuilt by the block)
 * The instance is the .colorSelectionContainer; the sibling image and label of the
 * wrapper are consumed too so they do not stay behind as default content.
 * When the onclick data is not available (e.g. stripped snapshot), a colour without its
 * own model image keeps only [swatch | name]; the selected colour always gets #image.
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href.trim().replace(/ /g, '%20'), ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

function makeImg(src, alt, document) {
  const img = document.createElement('img');
  img.src = absUrl(src);
  img.alt = alt || '';
  return img;
}

function bgUrl(el) {
  const style = el.getAttribute('style') || '';
  const m = style.match(/background-image\s*:\s*url\(\s*(?:&quot;|["'])?([^"')&]+(?:&(?!quot;)[^"')&]*)*)(?:&quot;|["'])?\s*\)/i);
  return m ? m[1] : '';
}

// changeContent('/Files/.../Colorway.png', 'Argent-Dusk', '') -> ['/Files/...png', 'Argent-Dusk', '']
function onclickArgs(el) {
  const code = el.getAttribute('onclick') || '';
  const m = code.match(/changeContent\s*\(([\s\S]*)\)/);
  if (!m) return [];
  const args = [];
  m[1].replace(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g, (all, a, b) => {
    args.push((a !== undefined ? a : b).replace(/\\(.)/g, '$1'));
    return all;
  });
  return args;
}

function nameFromToken(token) {
  return (token || '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const wrapper = element.closest('.colorways-selection-wrapper') || element.parentElement || element;
  const container = element.matches('.colorSelectionContainer')
    ? element
    : (element.querySelector('.colorSelectionContainer') || element);
  const current = wrapper.querySelector('.image-container img[src], img#image[src]');
  const currentName = cleanText(wrapper.querySelector('#colorName, .dynamicName'));

  const cells = [];
  Array.from(container.querySelectorAll('.colorSelection')).forEach((sw, i) => {
    const args = onclickArgs(sw);
    const token = Array.from(sw.classList).find((c) => /^colorSelection-./.test(c));
    const name = nameFromToken(args[1] || (token ? token.replace(/^colorSelection-/, '') : ''))
      || (i === 0 ? currentName : '');
    const swatchSrc = bgUrl(sw);
    let modelSrc = args[0] || '';
    if (!modelSrc && current && (i === 0 || (name && name === nameFromToken(currentName)))) {
      modelSrc = current.getAttribute('src');
    }
    if (!swatchSrc && !modelSrc && !name) return;
    const swatch = swatchSrc ? makeImg(swatchSrc, `${name} swatch`.trim(), document) : '';
    const model = modelSrc ? makeImg(modelSrc, name, document) : '';
    // Rows stay three cells wide; a colour without a known model image keeps an empty
    // third cell (the block then shows its swatch as the image).
    cells.push([swatch, name, model]);
  });

  if (!cells.length && current) {
    cells.push(['', currentName, makeImg(current.getAttribute('src'), currentName, document)]);
  }
  if (!cells.length) cells.push(['', '', '']);

  // the wrapper's image and colour label are rebuilt by the block
  if (wrapper !== element && wrapper.contains(element)) {
    Array.from(wrapper.children).forEach((child) => {
      if (child !== element && !child.contains(element)) child.remove();
    });
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'color-selector', cells });
  element.replaceWith(block);
}
