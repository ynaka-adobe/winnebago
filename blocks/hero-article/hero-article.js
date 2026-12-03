/**
 * hero-article: full-bleed article/landing banner image with an optional
 * text overlay (heading, text, CTA). Image-only banners are supported.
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

  if (content.textContent.trim() || content.querySelector('img, a')) {
    block.append(content);
  } else {
    block.classList.add('image-only');
  }
}
