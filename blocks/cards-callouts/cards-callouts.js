import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * A card body that holds a label plus a nested list (e.g. "Previous Models")
 * becomes a disclosure: the label toggles the list.
 */
function decorateDisclosure(body, index) {
  const list = body.querySelector(':scope > ul, :scope > ol');
  if (!list) return;
  const label = [...body.children].find((el) => el !== list && el.textContent.trim());
  if (!label || label.querySelector('a')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'cards-callouts-toggle';
  button.setAttribute('aria-expanded', 'false');
  const listId = `cards-callouts-list-${index}`;
  list.id = listId;
  list.classList.add('cards-callouts-list');
  list.hidden = true;
  button.setAttribute('aria-controls', listId);
  button.append(...label.childNodes);
  label.replaceChildren(button);
  const setOpen = (open) => {
    button.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
  };
  button.addEventListener('click', () => {
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });
  body.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !list.hidden) {
      setOpen(false);
      button.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!list.hidden && !body.contains(e.target)) setOpen(false);
  });
}

export default function decorate(block) {
  /* change to ul, li */
  const ul = document.createElement('ul');
  [...block.children].forEach((row, i) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-callouts-card-image';
      else {
        div.className = 'cards-callouts-card-body';
        decorateDisclosure(div, i);
      }
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.textContent = '';
  block.append(ul);
}
