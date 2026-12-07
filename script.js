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

const heroImg = document.querySelector('.hero-screen-media img');
document.querySelectorAll('[data-hero-screen]').forEach((tab) => {
  tab.addEventListener('click', () => {
    const key = tab.dataset.heroScreen;
    if (!heroImg || !key) return;
    heroImg.style.opacity = '0';
    window.setTimeout(() => {
      heroImg.src = `assets/app/${key === 'ventes' ? 'sales-white-2026' : 'dashboard-white-2026'}.jpg`;
      heroImg.alt = key === 'ventes' ? 'Aperçu réel de la page Ventes Qylot' : 'Aperçu réel du tableau de bord Qylot';
      heroImg.style.opacity = '1';
    }, 150);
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

// Intro de marque
const intro = document.getElementById('intro');
if (intro) {
  if (reduced) intro.classList.add('done');
  else setTimeout(() => intro.classList.add('done'), 2200);
}

// Halo qui suit la souris
const glow = document.querySelector('.cursor-glow');
if (glow && !reduced && matchMedia('(pointer:fine)').matches) {
  let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, raf;
  const animateGlow = () => {
    gx += (tx - gx) * .12; gy += (ty - gy) * .12;
    glow.style.transform = `translate(${gx - 180}px,${gy - 180}px)`;
    raf = requestAnimationFrame(animateGlow);
  };
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; glow.classList.add('on'); }, { passive: true });
  animateGlow();
  addEventListener('beforeunload', () => cancelAnimationFrame(raf));
}

// Boutons magnétiques
if (!reduced) document.querySelectorAll('[data-magnetic]').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * .12;
    const y = (e.clientY - r.top - r.height / 2) * .12;
    el.style.transform = `translate(${x}px,${y}px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

// Cartes qui réagissent au survol
if (!reduced) document.querySelectorAll('[data-tilt]').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - .5) * -3;
    const ry = ((e.clientX - r.left) / r.width - .5) * 3;
    el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});
