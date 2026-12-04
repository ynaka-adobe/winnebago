/**
 * columns-intro: two-column model introduction.
 * Authoring: one row, two cells - tagline cell (short heading or bold paragraph)
 * and body cell (description, "Starting at" price, italic disclaimer, CTA links).
 * A paragraph made only of italic text is the disclaimer; link-only paragraphs
 * are grouped into a CTA row.
 * @param {Element} block the block element
 */
function isLinkOnly(p) {
  const links = p.querySelectorAll('a');
  return links.length > 0
    && [...links].map((a) => a.textContent).join('').trim() === p.textContent.trim();
}

function isItalicOnly(p) {
  const em = p.querySelector('em, i');
  return !!em && !p.querySelector('a') && em.textContent.trim() === p.textContent.trim();
}

export default function decorate(block) {
  const rows = [...block.children];
  rows.forEach((row) => {
    row.classList.add('columns-intro-row');
    const cells = [...row.children];
    cells.forEach((cell, i) => {
      cell.classList.add(i === 0 && cells.length > 1 ? 'columns-intro-tagline' : 'columns-intro-body');
    });
  });
  block.classList.add(`columns-intro-${rows[0]?.children.length || 1}-cols`);

  block.querySelectorAll('.columns-intro-body').forEach((body) => {
    const paragraphs = [...body.querySelectorAll(':scope > p')];
    paragraphs.forEach((p) => {
      if (isItalicOnly(p)) p.classList.add('columns-intro-disclaimer');
      else if (/^starting at\b/i.test(p.textContent.trim())) p.classList.add('columns-intro-price');
    });
    const ctas = paragraphs.filter(isLinkOnly);
    if (ctas.length) {
      const actions = document.createElement('div');
      actions.className = 'columns-intro-actions';
      ctas[0].before(actions);
      actions.append(...ctas);
    }
  });
}
