/*
 * brochure-archive: dropdown picker of past brochures.
 * Authoring:
 *   - optional first one-cell row without a link: the picker label
 *     (default "Brochure Archive")
 *   - every link in the block becomes one option (text = option label,
 *     href = brochure PDF or page). Rows may be [label | link] or a list of links.
 * Renders the source site's styled dropdown: a toggle button over a list of links
 * (PDFs open in a new tab).
 */
let pickerId = 0;

function collect(block) {
  let label = 'Brochure Archive';
  const options = [];
  [...block.children].forEach((row) => {
    const links = [...row.querySelectorAll('a[href]')];
    if (!links.length) {
      const text = row.textContent.trim();
      if (text && !options.length) label = text;
      return;
    }
    const cells = [...row.children];
    const caption = cells.length > 1 && !cells[0].querySelector('a') ? cells[0].textContent.trim() : '';
    links.forEach((a) => {
      const text = a.textContent.trim();
      options.push({
        href: a.href,
        text: links.length === 1 && caption && /^https?:|\.pdf/i.test(text) ? caption : text || caption,
      });
    });
  });
  return { label, options };
}

export default function decorate(block) {
  const { label, options } = collect(block);
  pickerId += 1;
  const id = `brochure-archive-${pickerId}`;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'brochure-archive-toggle';
  toggle.id = `${id}-toggle`;
  toggle.textContent = label;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', `${id}-list`);

  const list = document.createElement('ul');
  list.className = 'brochure-archive-list';
  list.id = `${id}-list`;
  list.setAttribute('aria-labelledby', toggle.id);
  list.hidden = true;
  options.forEach(({ href, text }) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    if (/\.pdf($|\?)/i.test(href)) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    li.append(a);
    list.append(li);
  });

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', open);
    list.hidden = !open;
  };

  toggle.addEventListener('click', () => setOpen(list.hidden));
  block.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !list.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!list.hidden && !block.contains(e.target)) setOpen(false);
  });

  block.replaceChildren(toggle, list);
  if (!options.length) toggle.disabled = true;
}
