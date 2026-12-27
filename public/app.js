const landing = document.querySelector('#landing');
const registration = document.querySelector('#registration');
const dialog = document.querySelector('#poster-dialog');

const menuToggle = document.querySelector('.mobile-menu-toggle');
const mainNav = document.querySelector('#main-nav');
function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation menu');
  mainNav.classList.remove('is-open');
}
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  mainNav.classList.toggle('is-open', open);
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuToggle.focus();
  }
});

function route() {
  closeMenu();
  const [page, query = ''] = (location.hash.slice(1) || 'home').split('?');
  const registering = page === 'register';
  landing.hidden = registering;
  registration.hidden = !registering;
  document.title = registering ? 'Fighter registration · Gorkha Fight Tournament' : 'Gorkha Fight Tournament · Season 1';
  if (registering) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else {
    if (page === 'home') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      const target = document.getElementById(['event','divisions','rules','categories'].includes(page) ? page : 'home');
      requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth' }));
    }
  }
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const hash = link.getAttribute('href');
  if (location.hash !== hash) history.pushState(null, '', hash);
  route();
});
window.addEventListener('hashchange', route);
window.addEventListener('popstate', route);
route();
document.querySelector('#open-poster').addEventListener('click', () => dialog.showModal());
document.querySelector('#close-poster').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

// Scrub the illustrated exchange exclusively with page scrolling.
const motionStage = document.querySelector('.hero-art');
const motionGraphic = motionStage.querySelector('.fight-motion');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let motionFrame = 0;
let motionAnimations = [];

function updateScrollMotion() {
  motionFrame = 0;
  if (reducedMotion.matches) return;
  if (!motionAnimations.length) {
    motionStage.classList.add('is-playing', 'is-scrubbing');
    motionAnimations = motionGraphic.getAnimations({ subtree: true });
  }
  const hero = document.querySelector('.hero');
  const compact = window.matchMedia('(max-width: 640px)').matches;
  const distance = Math.max(1, hero.offsetHeight * (compact ? 0.58 : 0.85));
  const progress = Math.max(0, Math.min(1, window.scrollY / distance));
  for (const animation of motionAnimations) animation.currentTime = progress * 3340;
}

window.addEventListener('scroll', () => {
  if (!motionFrame) motionFrame = requestAnimationFrame(updateScrollMotion);
}, { passive: true });

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    motionStage.classList.remove('is-playing', 'is-scrubbing');
    motionAnimations = [];
  }
});
