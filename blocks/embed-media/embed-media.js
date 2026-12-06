/**
 * embed-media: video embed for YouTube, Vimeo or .mp4 links.
 * Default: an authored poster image (plus optional caption text such as a
 * duration) with a play button; the player loads on click.
 * Option `player`: no poster; the player loads when scrolled into view.
 * Option `light`: inline map / page embed (e.g. Google Maps) that loads when scrolled
 * into view; any authored image is ignored.
 * Option `red`: poster with a labelled "Play Video" pill instead of the round play icon.
 * Google Maps links become a maps embed; other links fall back to a generic iframe.
 */

function getEmbedSrc(url, autoplay) {
  const host = url.hostname;
  if (/youtu\.be$/.test(host) || /youtube(-nocookie)?\.com$/.test(host)) {
    let id = url.searchParams.get('v');
    if (/youtu\.be$/.test(host)) [, id] = url.pathname.split('/');
    if (!id && url.pathname.startsWith('/embed/')) [, , id] = url.pathname.split('/');
    if (!id && url.pathname.startsWith('/shorts/')) [, , id] = url.pathname.split('/');
    const params = new URLSearchParams({ rel: '0' });
    if (autoplay) {
      params.set('autoplay', '1');
      params.set('mute', '1');
    }
    return { type: 'youtube', src: `https://www.youtube.com/embed/${encodeURIComponent(id || '')}?${params}` };
  }
  if (/vimeo\.com$/.test(host)) {
    const id = url.pathname.split('/').filter(Boolean).pop();
    return { type: 'vimeo', src: `https://player.vimeo.com/video/${id}${autoplay ? '?autoplay=1&muted=1' : ''}` };
  }
  if (/\.mp4$/i.test(url.pathname)) return { type: 'video', src: url.href };
  if (/(^|\.)google\.[a-z.]+$/.test(host) && url.pathname.startsWith('/maps')) {
    if (url.pathname.startsWith('/maps/embed') || url.searchParams.get('output') === 'embed') {
      return { type: 'map', src: url.href };
    }
    const place = url.searchParams.get('q')
      || decodeURIComponent((url.pathname.match(/\/maps\/(?:place|search)\/([^/]+)/) || [])[1] || '').replace(/\+/g, ' ');
    if (place) return { type: 'map', src: `https://www.google.com/maps?q=${encodeURIComponent(place)}&output=embed` };
  }
  return { type: 'iframe', src: url.href };
}

function buildPlayer(href, autoplay) {
  const url = new URL(href, window.location.href);
  const { type, src } = getEmbedSrc(url, autoplay);
  const frame = document.createElement('div');
  frame.className = `embed-media-frame embed-media-${type}`;
  if (type === 'video') {
    const video = document.createElement('video');
    video.src = src;
    video.controls = true;
    video.playsInline = true;
    if (autoplay) {
      video.autoplay = true;
      video.muted = true;
    }
    frame.append(video);
  } else {
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = `Content from ${url.hostname}`;
    iframe.loading = 'lazy';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    iframe.allowFullscreen = true;
    frame.append(iframe);
  }
  return frame;
}

async function loadPlayer(block, href, autoplay) {
  if (block.classList.contains('embed-media-is-loaded')) return;
  const trigger = block.querySelector('.embed-media-placeholder');
  if (trigger && (block.classList.contains('modal') || block.closest('.media-tabs.modal'))) {
    const { createModal } = await import('../modal/modal.js');
    const player = buildPlayer(href, autoplay);
    const { block: modal, showModal } = await createModal([player]);
    const dialog = modal.querySelector('dialog');
    dialog.setAttribute('aria-label', 'Gallery video');
    dialog.addEventListener('close', () => {
      player.remove();
      trigger.focus();
    }, { once: true });
    showModal();
    return;
  }
  const stage = block.querySelector('.embed-media-stage');
  stage.replaceChildren(buildPlayer(href, autoplay));
  block.classList.add('embed-media-is-loaded');
}

const DURATION_RE = /^\d{1,2}(:\d{2}){1,2}$/;

/**
 * Card body for option `card`: moves everything but the duration out of the caption.
 * Title = first heading; short paragraphs right after it (date, views) = meta; the rest =
 * description.
 * @param {HTMLElement} caption caption holding cloned text elements
 * @returns {HTMLElement|null}
 */
function buildCardBody(caption) {
  const items = [...caption.children].filter((el) => !DURATION_RE.test(el.textContent.trim()));
  if (!items.length) return null;
  const body = document.createElement('div');
  body.className = 'embed-media-card-body';
  const top = document.createElement('div');
  top.className = 'embed-media-card-top';
  const meta = document.createElement('div');
  meta.className = 'embed-media-card-meta';
  let title = null;
  items.forEach((el) => {
    if (!title && /^H[2-4]$/.test(el.tagName)) {
      title = el;
      el.classList.add('embed-media-card-title');
      top.append(el);
    } else if (title && el.tagName === 'P' && el.textContent.trim().length <= 40
      && !body.querySelector('.embed-media-card-description')) {
      meta.append(el);
    } else {
      el.classList.add('embed-media-card-description');
      body.append(el);
    }
  });
  if (meta.childElementCount) top.append(meta);
  if (top.childElementCount) body.prepend(top);
  return body;
}

export default function decorate(block) {
  const link = block.querySelector('a[href]');
  if (!link) return;
  const { href } = link;
  const placeholder = block.querySelector('picture');

  // caption: any authored text other than the link URL itself
  const caption = document.createElement('div');
  caption.className = 'embed-media-caption';
  block.querySelectorAll('p, h2, h3, h4, span').forEach((el) => {
    if (el.querySelector('picture') || el.closest('a')) return;
    const clone = el.cloneNode(true);
    clone.querySelectorAll('a').forEach((a) => {
      if (a.href === href) a.remove();
    });
    if (clone.textContent.trim() && !el.parentElement.closest('p, h2, h3, h4')) caption.append(clone);
  });

  // option `card` (video library card): the duration badge stays on the poster, the other
  // text becomes the card body: title + meta (date, views) row above the description
  const isCard = block.classList.contains('card');
  const body = isCard ? buildCardBody(caption) : null;

  block.textContent = '';
  const stage = document.createElement('div');
  stage.className = 'embed-media-stage';
  block.append(stage);
  if (caption.childElementCount) (isCard ? stage : block).append(caption);
  if (body) block.append(body);

  const isRed = block.classList.contains('red');
  // a link labelled with words (not its URL) is the play button label (red pill)
  const linkLabel = link.textContent.trim();
  const playLabel = linkLabel && !/^https?:/i.test(linkLabel) ? linkLabel : 'Play Video';
  const usePoster = placeholder && !block.classList.contains('player')
    && !block.classList.contains('light');
  if (usePoster) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'embed-media-placeholder';
    button.setAttribute('aria-label', 'Play video');
    button.append(placeholder);
    const play = document.createElement('span');
    play.className = 'embed-media-play';
    if (isRed) {
      play.textContent = playLabel;
      button.setAttribute('aria-label', playLabel);
    }
    button.append(play);
    button.addEventListener('click', () => loadPlayer(block, href, true));
    stage.prepend(button);
  } else {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        loadPlayer(block, href, false);
      }
    });
    observer.observe(block);
  }
}
