/**
 * hero-article: full-bleed article/landing banner image with an optional
 * text overlay (heading, text, CTA). Image-only banners are supported.
 * Option `image-blue`: article header - a short byline / date / category paragraph
 * is shown as a navy sticker above the title.
 * @param {Element} block the block element
 */
export default function decorate(block) {
  const picture = block.querySelector('picture');
  const content = document.createElement('div');
  content.className = 'hero-article-content';

  [...block.querySelectorAll(':scope > div > div')].forEach((cell) => {
    // keep the picture separate from text content
    const pic = cell.querySelector('picture');
    if (pic && pic === picture) {
      const holder = pic.closest('p') || pic;
      holder.remove();
    }
    while (cell.firstChild) content.append(cell.firstChild);
  });

  block.textContent = '';
  if (picture) {
    const media = document.createElement('div');
    media.className = 'hero-article-media';
    media.append(picture);
    block.append(media);
  } else {
    block.classList.add('no-image');
  }

  if (block.classList.contains('image-blue')) {
    const children = [...content.children];
    const headingIndex = children.findIndex((el) => /^H[1-6]$/.test(el.tagName));
    children.forEach((el, index) => {
      if (el.tagName !== 'P' || el.querySelector('picture') || !el.textContent.trim()) return;
      if (el.textContent.trim().length > 80) return;
      // sticker: short paragraph above the title (date, author, category link)
      if (headingIndex === -1 || index < headingIndex) {
        el.classList.add('hero-article-tag');
      }
    });
    // source byline row: "author date" sticker followed by a "/ CATEGORY" sticker
    const tags = content.querySelectorAll('.hero-article-tag');
    if (tags.length > 1) tags[tags.length - 1].classList.add('hero-article-category');
  }

  if (content.textContent.trim() || content.querySelector('img, a')) {
    block.append(content);
  } else {
    block.classList.add('image-only');
  }
}
