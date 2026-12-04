/* eslint-disable */
/* global WebImporter */

/**
 * Winnebago sections transformer.
 *
 * beforeTransform: resolve each template section (selectors tried in order),
 * order them by source position, and insert an <hr> before every non-first
 * section. Styled sections get a temporary data-excat-section-id marker on
 * their <hr> (a styled first section gets a temporary marked <hr> too).
 *
 * afterTransform: add a Section Metadata block after each marker for styled
 * sections, then drop the markers and the first section's temporary <hr>.
 */

// Page chrome sections removed by the cleanup transformer: no break needed.
// form-error-holder (body > #auraErrorMessage, content-page) is an empty Salesforce holder.
const CHROME_SECTION_IDS = new Set(['page-utilities', 'order-context', 'form-error-holder']);
const MARKER = 'data-excat-section-id';
const FIRST_MARKER = 'data-excat-first-section';

function resolve(root, selectors) {
  const list = Array.isArray(selectors) ? selectors : [selectors];
  for (let i = 0; i < list.length; i += 1) {
    const sel = list[i];
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector: try next
    }
  }
  return null;
}

function resolvedSections(document, root, template) {
  const sections = (template && Array.isArray(template.sections)) ? template.sections : [];
  const found = [];
  const used = new Set();
  sections.forEach((section) => {
    if (CHROME_SECTION_IDS.has(section.id)) return;
    const el = resolve(root, section.selector) || resolve(document, section.selector);
    if (!el || used.has(el)) return;
    used.add(el);
    found.push({ section, el });
  });
  // Source order
  found.sort((a, b) => {
    if (a.el === b.el) return 0;
    // eslint-disable-next-line no-bitwise
    return (a.el.compareDocumentPosition(b.el) & 4) ? -1 : 1;
  });
  return found;
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;
  const template = (payload && payload.template) || {};
  if (!document || !Array.isArray(template.sections) || template.sections.length < 2) return;

  if (hookName === 'beforeTransform') {
    const found = resolvedSections(document, element, template);
    for (let i = found.length - 1; i >= 0; i -= 1) {
      const { section, el } = found[i];
      if (!el.parentNode) continue;
      if (i > 0) {
        const hr = document.createElement('hr');
        if (section.style) hr.setAttribute(MARKER, section.id);
        el.parentNode.insertBefore(hr, el);
      } else if (section.style) {
        const hr = document.createElement('hr');
        hr.setAttribute(MARKER, section.id);
        hr.setAttribute(FIRST_MARKER, 'true');
        el.parentNode.insertBefore(hr, el);
      }
    }
  }

  if (hookName === 'afterTransform') {
    const byId = new Map(template.sections.map((s) => [s.id, s]));
    const markers = Array.from(element.querySelectorAll(`hr[${MARKER}]`));
    for (let i = markers.length - 1; i >= 0; i -= 1) {
      const hr = markers[i];
      const section = byId.get(hr.getAttribute(MARKER));
      if (section && section.style) {
        // Section Metadata goes immediately after the section's own element
        // (the element directly following its marker <hr>), so it stays inside
        // that section even when the next section lives under another parent.
        const last = hr.nextElementSibling || hr;
        const meta = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells: { style: section.style },
        });
        last.parentNode.insertBefore(meta, last.nextSibling);
      }
      if (hr.hasAttribute(FIRST_MARKER)) {
        hr.remove();
      } else {
        hr.removeAttribute(MARKER);
      }
    }
  }
}
