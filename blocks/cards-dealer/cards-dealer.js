/*
 * cards-dealer: dealer directory grid (dealers of one state / province).
 * One row per dealer. Either several cells or one cell with one line per paragraph:
 *   city | dealer name (optionally a link to the dealer page) | details
 * Details: badge links (e.g. "Flying W Service Excellence Dealer"), address lines,
 * phone (tel: link or a phone-number line, linked automatically).
 * The block JS adds a class to every part so CSS never relies on position selectors.
 */
const PHONE_RE = /^\+?[\d\s().-]{7,}$/;
const LINE_SELECTOR = ':scope > p, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6, :scope > ul > li';

function lines(row) {
  const out = [];
  [...row.children].forEach((cell) => {
    const parts = [...cell.querySelectorAll(LINE_SELECTOR)];
    if (parts.length) {
      out.push(...parts);
    } else if (cell.textContent.trim()) {
      const p = document.createElement('p');
      p.append(...cell.childNodes);
      out.push(p);
    }
  });
  return out;
}

function linkPhone(el) {
  const existing = el.querySelector('a[href^="tel:"]');
  if (existing) return existing;
  const text = el.textContent.trim();
  if (!PHONE_RE.test(text)) return null;
  const a = document.createElement('a');
  a.href = `tel:${text.replace(/[^\d+]/g, '')}`;
  a.textContent = text;
  el.replaceChildren(a);
  return a;
}

function partClass(el, index, count) {
  if (index === 0 && count > 1) return 'cards-dealer-city';
  if (index === 1 || count === 1) return 'cards-dealer-name';
  if (linkPhone(el)) return 'cards-dealer-phone';
  if (el.querySelector('a')) return 'cards-dealer-badge';
  return 'cards-dealer-address';
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const parts = lines(row);
    if (!parts.length) return;
    const li = document.createElement('li');
    li.className = 'cards-dealer-card';
    parts.forEach((el, i) => {
      const cls = partClass(el, i, parts.length);
      el.classList.remove('button-container');
      el.querySelectorAll('a.button').forEach((a) => a.classList.remove('button', 'primary', 'secondary'));
      el.classList.add(cls);
      if (cls === 'cards-dealer-phone') {
        const icon = document.createElement('span');
        icon.className = 'cards-dealer-phone-icon';
        icon.setAttribute('aria-hidden', 'true');
        el.prepend(icon);
      }
      li.append(el);
    });
    ul.append(li);
  });
  // source fills the desktop grid column by column, five dealers per row max
  ul.style.setProperty('--cards-dealer-rows', Math.max(1, Math.ceil(ul.children.length / 5)));
  block.replaceChildren(ul);
}
