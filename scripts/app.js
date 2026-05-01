/* ── app.js: SPA navigation, scroll effects, reveal animations ── */
'use strict';

// ── Navigation ──
const navLinks = document.querySelectorAll('[data-page]');
const pages    = document.querySelectorAll('.page-section');
const navbar   = document.querySelector('.navbar');
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
const mobileClose = document.getElementById('mobileNavClose');

function navigateTo(pageId, pushState = true) {
  pages.forEach(p => p.classList.remove('active'));
  navLinks.forEach(l => l.classList.remove('active'));

  const target = document.getElementById('page-' + pageId);
  if (!target) return;

  if (document.startViewTransition) {
    document.startViewTransition(() => {
      target.classList.add('active');
    });
  } else {
    target.classList.add('active');
  }

  document.querySelectorAll(`[data-page="${pageId}"]`).forEach(l => l.classList.add('active'));

  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (pushState) history.pushState({ page: pageId }, '', '#' + pageId);

  // Trigger reveals on new page
  setTimeout(initReveal, 100);
}

navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const pageId = link.dataset.page;
    navigateTo(pageId);
    if (mobileNav.classList.contains('open')) closeMobileNav();
  });
});

// Initial load
const hash = location.hash.replace('#', '') || 'home';
navigateTo(hash, false);

// ── Navbar scroll effect ──
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// ── Mobile nav ──
function openMobileNav() {
  mobileNav.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeMobileNav() {
  mobileNav.classList.remove('open');
  document.body.style.overflow = '';
}
hamburger && hamburger.addEventListener('click', openMobileNav);
mobileClose && mobileClose.addEventListener('click', closeMobileNav);

// ── Reveal on scroll ──
function initReveal() {
  const reveals = document.querySelectorAll('.reveal:not(.visible)');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(el => observer.observe(el));
}
initReveal();

// ── Hero parallax ──
window.addEventListener('scroll', () => {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;
  const scrolled = window.scrollY;
  heroBg.style.transform = `scale(1.06) translateY(${scrolled * 0.3}px)`;
}, { passive: true });

// ── Hero load ──
window.addEventListener('load', () => {
  const hero = document.querySelector('.hero');
  if (hero) setTimeout(() => hero.classList.add('loaded'), 200);
});

// ── Testimonials carousel ──
let testimonialIndex = 0;
const track = document.querySelector('.testimonials-track');
const cards = document.querySelectorAll('.testimonial-card');
const prevBtn = document.getElementById('testimPrev');
const nextBtn = document.getElementById('testimNext');

function getVisible() {
  if (window.innerWidth <= 640) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}

function moveCarousel(dir) {
  if (!track || !cards.length) return;
  const visible = getVisible();
  const max = cards.length - visible;
  testimonialIndex = Math.max(0, Math.min(testimonialIndex + dir, max));
  const cardWidth = cards[0].offsetWidth + 24;
  track.style.transform = `translateX(-${testimonialIndex * cardWidth}px)`;
}

prevBtn && prevBtn.addEventListener('click', () => moveCarousel(-1));
nextBtn && nextBtn.addEventListener('click', () => moveCarousel(1));
window.addEventListener('resize', () => moveCarousel(0));

// ── Service tabs ──
const tabs = document.querySelectorAll('.service-tab');
const serviceCards = document.querySelectorAll('.service-card[data-category]');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const cat = tab.dataset.category;
    serviceCards.forEach(card => {
      if (cat === 'all' || card.dataset.category === cat) {
        card.style.display = '';
        card.classList.add('reveal');
        setTimeout(() => card.classList.add('visible'), 50);
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ── Gallery filter ──
const filterBtns = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-masonry .gallery-item[data-category]');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.filter;
    galleryItems.forEach(item => {
      item.style.display = (cat === 'all' || item.dataset.category === cat) ? '' : 'none';
    });
  });
});

// ── Back-button support ──
window.addEventListener('popstate', e => {
  const p = e.state?.page || 'home';
  navigateTo(p, false);
});
