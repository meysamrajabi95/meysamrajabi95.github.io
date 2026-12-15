// Keep the original animation hidden initially for visitors who prefer reduced motion.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const hideAnimations = () => {
  if (reducedMotion.matches) document.querySelectorAll('.research-animation').forEach(panel => { panel.open = false; });
};
hideAnimations();
reducedMotion.addEventListener('change', hideAnimations);

// Play the smaller, pausable version of the GIF only when it is on screen.
const fsiVideo = document.querySelector('#fsi-loop');
if (fsiVideo) {
  const figure = fsiVideo.closest('figure');
  const toggle = figure.querySelector('.fsi-toggle');
  let enabled = !reducedMotion.matches;
  let visible = false;
  let fallback = null;

  function updateControl() {
    const playing = fallback ? enabled && visible && !document.hidden : !fsiVideo.paused;
    toggle.classList.toggle('playing', playing);
    toggle.title = playing ? 'Pause animation' : 'Play animation';
    toggle.setAttribute('aria-label', toggle.title);
  }

  function syncPlayback() {
    const play = visible && !document.hidden && enabled;
    if (fallback) {
      fallback.src = play ? figure.querySelector('figcaption a').href : fsiVideo.poster;
      updateControl();
    } else if (play) {
      fsiVideo.play().catch(error => {
        if (error.name !== 'AbortError' && fsiVideo.paused && !fallback) {
          enabled = false;
          updateControl();
        }
      });
    } else {
      fsiVideo.pause();
    }
  }

  function useGif() {
    if (fallback) return;
    fallback = new Image(720, 400);
    fallback.alt = fsiVideo.getAttribute('aria-label');
    fallback.id = fsiVideo.id;
    fsiVideo.replaceWith(fallback);
    syncPlayback();
  }
  fsiVideo.addEventListener('error', useGif, { once: true });
  fsiVideo.addEventListener('play', updateControl);
  fsiVideo.addEventListener('pause', updateControl);
  toggle.addEventListener('click', () => { enabled = !enabled; syncPlayback(); });
  reducedMotion.addEventListener('change', () => { enabled = !reducedMotion.matches; syncPlayback(); });
  document.addEventListener('visibilitychange', syncPlayback);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(figure);
  fsiVideo.controls = false;
  toggle.hidden = false;
  if (fsiVideo.error) useGif();
}

// Bookmarks from the original single-page layout open the same topic.
if (document.querySelector('.topic-gallery')) {
  const oldSections = new Map([
    ['#wake-dynamics', 'wake-dynamics/'],
    ['#wake-title', 'wake-dynamics/'],
    ['#viv', 'viv/'],
    ['#viv-title', 'viv/'],
    ['#flow-sensing', 'flow-sensing/'],
    ['#sensing-title', 'flow-sensing/'],
    ['#research-methods-title', 'wake-dynamics/#research-methods-title'],
  ]);
  function openBookmarkedTopic() {
    const destination = oldSections.get(location.hash);
    if (destination) location.replace(destination);
  }
  openBookmarkedTopic();
  window.addEventListener('hashchange', openBookmarkedTopic);
}
