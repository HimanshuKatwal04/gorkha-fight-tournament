const landing = document.querySelector('#landing');
const registration = document.querySelector('#registration');
const form = document.querySelector('#registration-form');
const guardian = document.querySelector('#guardian-field');
const success = document.querySelector('#success');
const error = document.querySelector('#form-error');
const dialog = document.querySelector('#poster-dialog');

function updateGuardian() {
  const minor = Number(form.elements.age.value) >= 7 && Number(form.elements.age.value) < 18;
  guardian.hidden = !minor;
  form.elements.guardian.required = minor;
  if (!minor) form.elements.guardian.value = '';
}
form.elements.age.addEventListener('input', updateGuardian);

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
    if (!success.hidden) {
      success.hidden = true;
      form.hidden = false;
    }
    const event = new URLSearchParams(query).get('event');
    if (['Kick light', 'Low kick'].includes(event)) form.elements.event.value = event;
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

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector('button[type=submit]');
  if (button.disabled) return;
  error.hidden = true;
  button.disabled = true;
  button.textContent = 'Saving registration…';
  const data = Object.fromEntries(new FormData(form));
  data.consent = form.elements.consent.checked;
  try {
    const response = await fetch('/api/registrations', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Registration could not be saved.');
    document.querySelector('#reference').textContent = result.id;
    form.hidden = true;
    success.hidden = false;
    form.reset();
    updateGuardian();
    success.scrollIntoView({ behavior:'smooth', block:'center' });
  } catch (err) {
    error.textContent = err.message || 'Unable to connect. Please try again.';
    error.hidden = false;
  } finally {
    button.disabled = false;
    button.innerHTML = 'Submit registration <span aria-hidden="true">↗</span>';
  }
});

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
