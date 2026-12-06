/**
 * hero-banner: full-bleed banner. Layout is CSS-driven: the authored
 * picture is positioned behind the text content.
 *
 * Additive behavior: when the block contains a video link (.mp4, YouTube
 * or Vimeo), it is rendered as a muted, autoplaying, looping background
 * video behind the content (the picture, if any, stays as poster/fallback)
 * and a pause/play toggle is added (mp4 directly, YouTube/Vimeo through their
 * postMessage player APIs). Options (dark, dark-2, dark-grey-2)
 * are CSS-only branches.
 *
 * Option `dark` covers two layouts: the centred logo/knockout hero (an inline
 * picture after the background row) and the homepage headline hero (title +
 * subtitle + CTA, no inline artwork). The latter gets `hero-banner-headline`
 * so its left-aligned layout is styled without touching the centred one.
 *
 * Options grey, dark-grey, slim and centered are CSS-only branches. A banner with
 * no option and no inline artwork (logo) is a plain photo hero and gets
 * `hero-banner-photo` (plus `hero-banner-image-only` when it carries no text), so
 * the plain logo-statement layout is left untouched.
 */

const VIDEO_RE = /\.mp4(\?|$)|youtube\.com|youtu\.be|vimeo\.com/i;

function youtubeId(url) {
  if (/youtu\.be$/.test(url.hostname)) return url.pathname.split('/')[1];
  if (url.pathname.startsWith('/embed/')) return url.pathname.split('/')[2];
  return url.searchParams.get('v');
}

function buildBackgroundVideo(href, poster) {
  const url = new URL(href, window.location.href);
  const wrapper = document.createElement('div');
  wrapper.className = 'hero-banner-video';
  wrapper.setAttribute('aria-hidden', 'true');

  if (/\.mp4$/i.test(url.pathname)) {
    const video = document.createElement('video');
    video.muted = true;
    video.autoplay = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    if (poster) video.poster = poster;
    const source = document.createElement('source');
    source.src = url.href;
    source.type = 'video/mp4';
    video.append(source);
    wrapper.append(video);
    const control = {
      isPaused: () => video.paused,
      play: () => video.play(),
      pause: () => video.pause(),
    };
    return { wrapper, video, control };
  }

  const iframe = document.createElement('iframe');
  iframe.title = 'Background video';
  iframe.tabIndex = -1;
  iframe.allow = 'autoplay; encrypted-media';
  let player;
  if (/vimeo\.com$/.test(url.hostname)) {
    const id = url.pathname.split('/').filter(Boolean).pop();
    iframe.src = `https://player.vimeo.com/video/${id}?background=1&autoplay=1&loop=1&muted=1`;
    player = {
      origin: 'https://player.vimeo.com',
      message: (play) => ({ method: play ? 'play' : 'pause' }),
    };
  } else {
    const id = encodeURIComponent(youtubeId(url) || '');
    const origin = encodeURIComponent(window.location.origin);
    iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&playsinline=1&enablejsapi=1&origin=${origin}`;
    player = {
      origin: 'https://www.youtube.com',
      message: (play) => ({ event: 'command', func: play ? 'playVideo' : 'pauseVideo', args: [] }),
    };
  }
  wrapper.append(iframe);

  // embedded players are driven through their postMessage APIs
  let paused = false;
  const control = {
    isPaused: () => paused,
    play: () => {
      paused = false;
      iframe.contentWindow?.postMessage(JSON.stringify(player.message(true)), player.origin);
    },
    pause: () => {
      paused = true;
      iframe.contentWindow?.postMessage(JSON.stringify(player.message(false)), player.origin);
    },
  };
  return { wrapper, video: null, control };
}

function setToggleState(button, paused) {
  button.classList.toggle('is-paused', paused);
  button.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
}

function addToggle(block, control) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hero-banner-video-toggle';
  setToggleState(button, false);
  button.addEventListener('click', () => {
    if (control.isPaused()) control.play();
    else control.pause();
    setToggleState(button, control.isPaused());
  });
  block.append(button);
  return button;
}

function markHeadlineLayout(block) {
  if (!block.classList.contains('dark')) return;
  const rows = [...block.children];
  const hasInlineArtwork = rows.slice(1).some((row) => row.querySelector('picture'));
  const hasCta = block.querySelector('a.button, .button-container a');
  const hasHeading = block.querySelector('h1, h2, h3');
  if (!hasInlineArtwork && hasCta && hasHeading) block.classList.add('hero-banner-headline');
}

const LAYOUT_OPTIONS = ['dark', 'dark-2', 'dark-grey-2', 'grey', 'dark-grey', 'slim', 'centered'];

function markPhotoLayout(block) {
  if (LAYOUT_OPTIONS.some((option) => block.classList.contains(option))) return;
  const rows = [...block.children];
  if (rows.slice(1).some((row) => row.querySelector('picture'))) return;
  block.classList.add('hero-banner-photo');
  if (!block.textContent.trim()) block.classList.add('hero-banner-image-only');
}

function addSeriesVideo(block) {
  const link = [...block.querySelectorAll('a[href]')].find((a) => VIDEO_RE.test(a.href));
  if (!link) return;
  const url = new URL(link.href);
  if (!['www.youtube.com', 'youtube.com', 'youtu.be'].includes(url.hostname)) return;
  const id = youtubeId(url);
  if (!id) return;
  link.addEventListener('click', async (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const { createModal } = await import('../modal/modal.js');
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    frame.title = `${block.querySelector('h1')?.textContent.trim() || 'Model'} video`;
    frame.className = 'hero-banner-series-video';
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    const { block: modal, showModal } = await createModal([frame]);
    const dialog = modal.querySelector('dialog');
    dialog.setAttribute('aria-label', frame.title);
    dialog.addEventListener('close', () => {
      frame.removeAttribute('src');
      link.focus();
    }, { once: true });
    showModal();
  });
}

export default function decorate(block) {
  if (block.classList.contains('series')) {
    block.classList.add('hero-banner-photo');
    if (!block.classList.contains('series-strip')) {
      // Cover scaling needs the wide source even when the visible mobile box is narrow.
      block.querySelector('picture source')?.removeAttribute('media');
      const overview = block.closest('main')?.querySelector('.series-intro');
      if (overview && !overview.id && !document.getElementById('overview')) {
        overview.id = 'overview';
      }
    }
    addSeriesVideo(block);
    return;
  }
  markHeadlineLayout(block);
  const section = block.closest('.section');
  if (block.classList.contains('hero-banner-headline')
    && section === document.querySelector('main > .section')
    && section?.nextElementSibling?.querySelector('.cards-promo')) {
    block.classList.add('hero-banner-homepage');
  }
  markPhotoLayout(block);
  const videoLink = [...block.querySelectorAll('a[href]')].find((a) => VIDEO_RE.test(a.href));
  if (!videoLink) return;

  const { href } = videoLink;
  const holder = videoLink.closest('p');
  if (holder && holder.textContent.trim() === videoLink.textContent.trim()) holder.remove();
  else videoLink.remove();

  const posterImg = block.querySelector('picture img');
  const poster = posterImg?.currentSrc || posterImg?.src;
  const { wrapper, video, control } = buildBackgroundVideo(href, poster);
  block.classList.add('hero-banner-has-video');
  block.prepend(wrapper);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (video && reduceMotion) video.removeAttribute('autoplay');
  const button = addToggle(block, control);
  if (reduceMotion) {
    if (video) control.pause();
    else wrapper.querySelector('iframe')?.addEventListener('load', () => control.pause(), { once: true });
    setToggleState(button, true);
  }
}
