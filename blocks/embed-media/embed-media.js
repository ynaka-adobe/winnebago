/**
 * embed-media: video embed for YouTube, Vimeo or .mp4 links.
 * Default: an authored poster image (plus optional caption text such as a
 * duration) with a play button; the player loads on click.
 * Option `player`: no poster; the player loads when scrolled into view.
 * Other links fall back to a generic iframe.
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

function loadPlayer(block, href, autoplay) {
  if (block.classList.contains('embed-media-is-loaded')) return;
  const stage = block.querySelector('.embed-media-stage');
  stage.replaceChildren(buildPlayer(href, autoplay));
  block.classList.add('embed-media-is-loaded');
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

  block.textContent = '';
  const stage = document.createElement('div');
  stage.className = 'embed-media-stage';
  block.append(stage);
  if (caption.childElementCount) block.append(caption);

  const usePoster = placeholder && !block.classList.contains('player');
  if (usePoster) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'embed-media-placeholder';
    button.setAttribute('aria-label', 'Play video');
    button.append(placeholder);
    const play = document.createElement('span');
    play.className = 'embed-media-play';
    button.append(play);
    button.addEventListener('click', () => loadPlayer(block, href, true));
    stage.append(button);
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
