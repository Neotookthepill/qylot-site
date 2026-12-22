const nav = document.getElementById('main-nav');
const menu = document.querySelector('.menu-button');
const header = document.querySelector('.site-header');

menu?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menu?.setAttribute('aria-expanded', 'false');
}));

const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 12);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

document.getElementById('year').textContent = String(new Date().getFullYear());

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = document.querySelectorAll('.reveal, [data-reveal]');
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
  revealItems.forEach((el) => io.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add('in'));
}

const counters = document.querySelectorAll('[data-count]');
const animateCounter = (el) => {
  const target = Number(el.dataset.count || 0);
  if (reduced) { el.textContent = String(target); return; }
  const duration = 900;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
if ('IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.7 });
  counters.forEach((el) => counterObserver.observe(el));
} else {
  counters.forEach(animateCounter);
}

const progress = document.querySelector('.scroll-progress');
const onProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
};
onProgress();
window.addEventListener('scroll', onProgress, { passive: true });
window.addEventListener('resize', onProgress);

const showcase = document.querySelector('.showcase');
const showcaseImage = document.getElementById('showcase-image');
const showcaseUrl = document.getElementById('showcase-url');
const showcaseLabel = document.getElementById('showcase-label');
const screenMap = {
  'tableau-de-bord': { url: 'app.qylot.fr / tableau de bord', label: 'Tableau de bord' },
  'ventes': { url: 'app.qylot.fr / ventes', label: 'Ventes & commissions' },
};
document.querySelectorAll('.showcase-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const key = tab.dataset.screen;
    if (!key || !screenMap[key] || !showcaseImage) return;
    document.querySelectorAll('.showcase-tab').forEach((t) => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    showcase.classList.add('switching');
    window.setTimeout(() => {
      showcaseImage.src = `assets/app/${key === 'ventes' ? 'sales-white-2026' : 'dashboard-white-2026'}.jpg`;
      showcaseImage.alt = `Aperçu ${screenMap[key].label} Qylot`;
      showcaseUrl.textContent = screenMap[key].url;
      showcaseLabel.textContent = screenMap[key].label;
      showcase.classList.remove('switching');
    }, 160);
  });
});


// Parallaxe douce du hero : mouvement lié au scroll, désactivé si mouvement réduit.
const heroScreen = document.querySelector('.hero-screen');
if (heroScreen && !reduced) {
  let ticking = false;
  const parallax = () => {
    const rect = heroScreen.getBoundingClientRect();
    const progress = Math.max(-1, Math.min(1, (innerHeight / 2 - rect.top) / innerHeight));
    heroScreen.style.transform = `perspective(1200px) rotateY(${progress * -1.5}deg) rotateX(${progress * 1.1}deg) translateY(${progress * -5}px)`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(parallax); ticking = true; }
  }, { passive: true });
  parallax();
}

const seeMore = document.querySelector('[data-see-more]');
const moreContent = document.getElementById('see-more-content');
seeMore?.addEventListener('click', () => {
  const open = seeMore.getAttribute('aria-expanded') !== 'true';
  seeMore.setAttribute('aria-expanded', String(open));
  moreContent?.classList.toggle('open', open);
  seeMore.firstChild.textContent = open ? 'Voir moins ' : 'Voir plus ';
});





// Bascule simple des captures du hero.
const heroImage = document.getElementById('hero-screen-image');
const heroTabs = Array.from(document.querySelectorAll('[data-hero-image]'));
const heroSources = {
  dashboard: { base: 'dashboard', alt: 'Tableau de bord Qylot en thème clair' },
  ventes: { base: 'ventes', alt: 'Page Ventes Qylot en thème clair' },
  commissions: { base: 'commissions', alt: 'Page Commissions Qylot en thème clair' },
};
const setHeroSource = (key) => {
  const data = heroSources[key];
  if (!heroImage || !data) return;
  heroImage.src = `assets/app/${data.base}-1200.webp`;
  heroImage.srcset = `assets/app/${data.base}-640.webp 640w, assets/app/${data.base}-1200.webp 1200w, assets/app/${data.base}-2000.webp 2000w`;
  heroImage.alt = data.alt;
  heroImage.dataset.full = `assets/app/${data.base}-2000.webp`;
};
heroTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    const data = heroSources[tab.dataset.heroImage];
    if (!heroImage || !data) return;
    heroTabs.forEach((t) => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
    tab.classList.add('active'); tab.setAttribute('aria-selected','true');
    heroImage.style.opacity = '0';
    setTimeout(() => { setHeroSource(tab.dataset.heroImage); heroImage.style.opacity = '1'; }, 140);
  });
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + heroTabs.length) % heroTabs.length;
    heroTabs[next].click(); heroTabs[next].focus();
  });
});

// Formulaire de démo
const demoModal = document.getElementById('demo');
const demoForm = document.getElementById('demo-form');
const DEMO_API = 'https://kylot-preview-api-qa.onrender.com/api/public/demo-request';
const demoSuccess = document.getElementById('demo-success');
const demoPlan = document.getElementById('demo-plan');
let lastFocused = null;
const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const trapFocus = (event, container) => {
  if (event.key !== 'Tab' || !container) return;
  const items = [...container.querySelectorAll(focusable)].filter((el) => el.offsetParent !== null);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
};
const openDemo = (plan = '') => {
  if (!demoModal) return;
  lastFocused = document.activeElement;
  demoModal.classList.add('open');
  demoModal.setAttribute('aria-hidden','false');
  if (demoPlan) demoPlan.value = plan;
  document.body.style.overflow = 'hidden';
  setTimeout(() => demoForm?.querySelector('input')?.focus(), 80);
};
const closeDemo = () => {
  if (!demoModal?.classList.contains('open')) return;
  demoModal.classList.remove('open');
  demoModal.setAttribute('aria-hidden','true');
  document.body.style.overflow = '';
  lastFocused?.focus?.();
};
document.querySelectorAll('[data-demo-open]').forEach((el) => el.addEventListener('click', (e) => {
  e.preventDefault();
  openDemo(el.dataset.plan || '');
}));
document.querySelectorAll('[data-demo-close]').forEach((el) => el.addEventListener('click', closeDemo));
if (new URLSearchParams(location.search).has('demo')) setTimeout(() => openDemo(), 200);
addEventListener('keydown', (e) => { if (e.key === 'Tab') trapFocus(e, demoModal); if (e.key === 'Escape') closeDemo(); });
demoForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('demo-error');
  const submit = demoForm.querySelector('button[type="submit"]');
  if (errorEl) { errorEl.hidden = true; errorEl.textContent = ''; }
  if (submit) { submit.disabled = true; submit.textContent = 'Envoi en cours…'; }
  try {
    const payload = Object.fromEntries(new FormData(demoForm).entries());
    const res = await fetch(DEMO_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error((typeof err.detail === 'string' && err.detail) || 'La demande n’a pas pu être envoyée.');
    }
    demoForm.hidden = true;
    if (demoSuccess) demoSuccess.hidden = false;
    demoForm.reset();
  } catch (err) {
    if (errorEl) { errorEl.textContent = err.message || 'La demande n’a pas pu être envoyée. Réessayez.'; errorEl.hidden = false; }
  } finally {
    if (submit) { submit.disabled = false; submit.innerHTML = 'Demander ma démo <span aria-hidden="true">→</span>'; }
  }
});


// Agrandissement de la capture.
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
document.querySelector('[data-lightbox]')?.addEventListener('click', () => {
  if (!lightbox || !lightboxImage || !heroImage) return;
  lastFocused = document.activeElement;
  lightboxImage.src = heroImage.dataset.full || heroImage.src;
  lightboxImage.alt = heroImage.alt;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => lightbox.querySelector('[data-lightbox-close]')?.focus(), 30);
});
const closeLightbox = () => {
  if (!lightbox?.classList.contains('open')) return;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden','true');
  document.body.style.overflow = '';
  lastFocused?.focus?.();
};
document.querySelector('[data-lightbox-close]')?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
addEventListener('keydown', (e) => { if (e.key === 'Tab') trapFocus(e, lightbox); if (e.key === 'Escape') closeLightbox(); });
