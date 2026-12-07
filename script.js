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



// Démo produit du hero : trois séquences, pause et navigation.
const player = document.querySelector('[data-hero-player]');
if (player) {
  const scenes = Array.from(player.querySelectorAll('.hero-scene'));
  const buttons = Array.from(document.querySelectorAll('[data-hero-scene]'));
  const caption = player.querySelector('[data-hero-caption]');
  const progress = player.querySelector('[data-hero-progress]');
  const pause = player.querySelector('[data-hero-pause]');
  const copy = {
    dashboard: ['Vue d’ensemble', 'Ce qui compte aujourd’hui.'],
    ventes: ['Ventes', 'Chaque euro, chaque commission.'],
    chantiers: ['Chantiers', 'Le terrain et le bureau, reliés.'],
  };
  let current = 0, timer = null, playing = !reduced;
  const show = (index, user = false) => {
    current = (index + scenes.length) % scenes.length;
    const key = scenes[current].dataset.scene;
    scenes.forEach((scene, i) => scene.classList.toggle('active', i === current));
    buttons.forEach((button, i) => {
      const active = i === current;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    if (caption) caption.innerHTML = `${copy[key][0]}<span>${copy[key][1]}</span>`;
    if (progress) {
      progress.classList.remove('run');
      void progress.offsetWidth;
      if (playing) progress.classList.add('run');
    }
    if (user) restart();
  };
  const restart = () => {
    clearTimeout(timer);
    if (playing) timer = setTimeout(() => { show(current + 1); restart(); }, 4800);
  };
  buttons.forEach((button, i) => button.addEventListener('click', () => { show(i, true); if (pause) { playing = true; pause.textContent = 'Pause'; pause.setAttribute('aria-label','Mettre la démo en pause'); } }));
  if (pause) pause.addEventListener('click', () => {
    playing = !playing;
    pause.textContent = playing ? 'Pause' : 'Lecture';
    pause.setAttribute('aria-label', playing ? 'Mettre la démo en pause' : 'Lancer la démo');
    progress?.classList.toggle('run', playing);
    if (playing) { show(current); restart(); } else { clearTimeout(timer); }
  });
  if (!reduced) { restart(); } else { show(0); }
}
