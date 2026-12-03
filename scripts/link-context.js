/*
 * Generic call-to-action labels ("Learn More", "Read More", "Details") give screen-reader and
 * voice users many identical links that go to different pages. Append visually hidden context
 * (the item's heading, plus its eyebrow label when there is one) so each link has a unique,
 * descriptive accessible name while the visible text stays the same.
 */
const GENERIC_LINK = /^(learn more|read more|explore|details|compare|view model|view details|more|shop local inventory|find out more|see more)$/i;

function headingText(item) {
  const heading = item.querySelector('h1, h2, h3, h4, h5, h6');
  return heading ? heading.textContent.replace(/\s+/g, ' ').trim() : '';
}

/**
 * @param {Element} block the decorated block
 * @param {string} itemSelector selector for one item (card/row) inside the block
 */
export default function describeGenericLinks(block, itemSelector) {
  block.querySelectorAll(itemSelector).forEach((item) => {
    const context = headingText(item);
    if (!context) return;
    item.querySelectorAll('a[href]').forEach((a) => {
      const label = a.textContent.replace(/\s+/g, ' ').trim();
      if (!GENERIC_LINK.test(label) || a.hasAttribute('aria-label') || a.querySelector('.visually-hidden')) return;
      const hint = document.createElement('span');
      hint.className = 'visually-hidden';
      hint.textContent = `, ${context}`;
      a.append(hint);
    });
  });
}

/**
 * Page text: a generic link after a heading in default content ("WinnebagoLife … Learn More")
 * takes that heading as its context.
 * @param {Element} main the page main element
 */
export function describeGenericTextLinks(main) {
  main.querySelectorAll('.default-content-wrapper a[href]').forEach((a) => {
    const label = a.textContent.replace(/\s+/g, ' ').trim();
    if (!GENERIC_LINK.test(label) || a.hasAttribute('aria-label') || a.querySelector('.visually-hidden')) return;
    const wrapper = a.closest('.default-content-wrapper');
    const headings = [...wrapper.querySelectorAll('h1, h2, h3, h4, h5, h6')]
      // eslint-disable-next-line no-bitwise
      .filter((h) => h.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING);
    const heading = headings.pop();
    if (!heading) return;
    const hint = document.createElement('span');
    hint.className = 'visually-hidden';
    hint.textContent = `, ${heading.textContent.replace(/\s+/g, ' ').trim()}`;
    a.append(hint);
  });
}
