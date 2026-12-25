(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-nav');

  const setHeaderState = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  const closeNav = () => {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('is-open');
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      nav.classList.toggle('is-open', !open);
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav));
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeNav(); });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Carry campaign parameters from a launch post through to Play's install-referrer URL.
  const pageParams = new URLSearchParams(window.location.search);
  const campaign = new URLSearchParams({
    utm_source: pageParams.get('utm_source') || 'showcase',
    utm_medium: pageParams.get('utm_medium') || 'website',
    utm_campaign: pageParams.get('utm_campaign') || 'launch'
  });
  document.querySelectorAll('.js-play-link').forEach((link) => {
    const url = new URL('https://play.google.com/store/apps/details');
    url.searchParams.set('id', 'com.ssimran.castlebreakers');
    url.searchParams.set('referrer', campaign.toString());
    link.href = url.toString();
  });

  const shots = [
    { src: 'assets/images/03-battle.jpg', alt: 'Castle Breakers battle screenshot with a rolling fortress, gates, and an enemy keep.', caption: 'The siege — Read the arc. Pick your moment. Fire.' },
    { src: 'assets/images/01-voyage.jpg', alt: 'The Castle Breakers voyage map with islands and stages to unlock.', caption: 'The voyage — Chart four climates and unlock the next island.' },
    { src: 'assets/images/02-multiplayer.jpg', alt: 'Castle Breakers local Versus screen with two rival castles.', caption: 'The rivalry — Two players, one device, no mercy.' },
    { src: 'assets/images/04-battle.jpg', alt: 'Another Castle Breakers battlefield with a wheeled castle facing the enemy keep.', caption: 'The rematch — A fresh field, a tougher keep, a bigger grudge.' },
    { src: 'assets/images/02-intro.jpg', alt: 'Castle Breakers intro artwork introducing the game world.', caption: 'The call to arms — Set sail, spin up the Forge, and roll out.' }
  ];

  const rail = document.getElementById('screenshot-rail');
  const prev = document.getElementById('rail-prev');
  const next = document.getElementById('rail-next');
  const dots = document.getElementById('rail-dots');
  if (rail && prev && next && dots) {
    const cards = Array.from(rail.querySelectorAll('.shot'));
    const dotButtons = cards.map((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Go to screenshot ${index + 1} of ${cards.length}`);
      dot.addEventListener('click', () => rail.scrollTo({ left: cards[index].offsetLeft - rail.offsetLeft, behavior: 'smooth' }));
      dots.appendChild(dot);
      return dot;
    });

    const activeIndex = () => {
      const center = rail.scrollLeft + rail.clientWidth / 2;
      let best = 0;
      let distance = Infinity;
      cards.forEach((card, index) => {
        const cardCenter = card.offsetLeft - rail.offsetLeft + card.offsetWidth / 2;
        const d = Math.abs(center - cardCenter);
        if (d < distance) { distance = d; best = index; }
      });
      return best;
    };
    const updateDots = () => dotButtons.forEach((dot, index) => dot.classList.toggle('is-active', index === activeIndex()));
    const step = (direction) => {
      const card = cards[0];
      const gap = parseFloat(getComputedStyle(rail).columnGap) || 22;
      rail.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
    };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    rail.addEventListener('scroll', updateDots, { passive: true });
    window.addEventListener('resize', updateDots);
    updateDots();
  }

  const dialog = document.getElementById('lightbox');
  const dialogImage = document.getElementById('lightbox-img');
  const dialogCaption = document.getElementById('lightbox-caption');
  if (dialog && dialogImage && dialogCaption && typeof dialog.showModal === 'function') {
    let current = 0;
    const render = (index) => {
      current = (index + shots.length) % shots.length;
      const shot = shots[current];
      dialogImage.src = shot.src;
      dialogImage.alt = shot.alt;
      dialogCaption.textContent = `${shot.caption} · ${current + 1} / ${shots.length}`;
    };
    document.querySelectorAll('.shot__open').forEach((button) => {
      button.addEventListener('click', () => {
        render(Number(button.dataset.index) || 0);
        document.documentElement.style.overflow = 'hidden';
        dialog.showModal();
      });
    });
    dialog.querySelector('.lightbox__close').addEventListener('click', () => dialog.close());
    dialog.querySelector('.lightbox__nav--prev').addEventListener('click', () => render(current - 1));
    dialog.querySelector('.lightbox__nav--next').addEventListener('click', () => render(current + 1));
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') render(current - 1);
      if (event.key === 'ArrowRight') render(current + 1);
    });
    dialog.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  }
})();
