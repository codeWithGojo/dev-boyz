'use strict';
/* Dev Boyz — shared interactions for every page.
   Theme + font switch, entrance intro, custom cursor, ripples, magnetic buttons,
   scroll reveals, header behaviour, mobile menu, hero slider and the WhatsApp enquiry form. */

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const WHATSAPP = '2347062723107';

function store(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch { return null; }
}

/* ---------- Theme (light = Plus Jakarta Sans, dark = Space Grotesk) ---------- */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const toggle = $('.theme-toggle');
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  $('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#090b06' : '#f3f5ec');
}

function initTheme() {
  const toggle = $('.theme-toggle');
  applyTheme(document.documentElement.dataset.theme || 'light');
  toggle?.addEventListener('click', event => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    store('devboyz-theme', next);
    if (!document.startViewTransition || reduceMotion) return applyTheme(next);
    const r = toggle.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement.style;
    root.setProperty('--vt-x', x + 'px');
    root.setProperty('--vt-y', y + 'px');
    root.setProperty('--vt-r', radius + 'px');
    document.startViewTransition(() => applyTheme(next));
  });
}

/* ---------- Entrance ---------- */
function initIntro() {
  const intro = $('.intro');
  const done = () => document.body.classList.add('entered');
  let seen = false;
  try { seen = sessionStorage.getItem('devboyz-intro') === '1'; } catch {}
  if (!intro || reduceMotion || seen) {
    intro?.remove();
    requestAnimationFrame(() => requestAnimationFrame(done));
    return;
  }
  try { sessionStorage.setItem('devboyz-intro', '1'); } catch {}
  document.documentElement.style.overflow = 'hidden';
  const bar = $('.intro-bar i', intro);
  const count = $('.intro-count', intro);
  const duration = 1400;
  const start = performance.now();
  (function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    bar.style.transform = `scaleX(${eased})`;
    count.textContent = String(Math.round(eased * 100)).padStart(3, '0');
    if (t < 1) return requestAnimationFrame(tick);
    intro.classList.add('done');
    document.documentElement.style.overflow = '';
    setTimeout(done, 250);
    setTimeout(() => intro.remove(), 1000);
  })(start);
  intro.addEventListener('click', () => { intro.classList.add('done'); document.documentElement.style.overflow = ''; done(); setTimeout(() => intro.remove(), 900); }, { once: true });
}

/* ---------- Custom cursor (ported from Cantica: dot + easing ring) ---------- */
function initCursor() {
  if (!finePointer || reduceMotion) return;
  const dot = Object.assign(document.createElement('div'), { className: 'cursor-dot' });
  const ring = Object.assign(document.createElement('div'), { className: 'cursor-ring' });
  const label = document.createElement('span');
  ring.append(label);
  dot.setAttribute('aria-hidden', 'true');
  ring.setAttribute('aria-hidden', 'true');
  document.body.append(dot, ring);
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, started = false;
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate(${x - 4}px, ${y - 4}px)`;
    if (!started) { started = true; rx = x; ry = y; document.body.classList.add('has-cursor'); }
  }, { passive: true });
  (function loop() {
    rx += (x - rx) * .17; ry += (y - ry) * .17;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(loop);
  })();
  const interactive = 'a, button, summary, select, label, [data-cursor]';
  document.addEventListener('pointerover', e => {
    const target = e.target.closest(interactive);
    if (!target) return;
    const text = target.closest('[data-cursor]')?.dataset.cursor;
    ring.classList.toggle('label', Boolean(text));
    ring.classList.toggle('hover', !text);
    label.textContent = text || '';
  });
  document.addEventListener('pointerout', e => {
    if (e.target.closest(interactive) && !e.relatedTarget?.closest?.(interactive)) ring.classList.remove('hover', 'label');
  });
  addEventListener('pointerdown', () => ring.classList.add('down'));
  addEventListener('pointerup', () => ring.classList.remove('down'));
  document.addEventListener('pointerleave', () => document.body.classList.add('cursor-hidden'));
  document.addEventListener('pointerenter', () => document.body.classList.remove('cursor-hidden'));
}

/* ---------- Micro-interactions ---------- */
function initRipples() {
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest('.btn, .theme-toggle');
    if (!el || reduceMotion) return;
    const r = el.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const wave = document.createElement('span');
    wave.className = 'ripple';
    wave.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    el.append(wave);
    setTimeout(() => wave.remove(), 650);
  });
}

function initMagnetic() {
  if (!finePointer || reduceMotion) return;
  for (const el of $$('[data-magnetic]')) {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * .25;
      const dy = (e.clientY - r.top - r.height / 2) * .35;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
}

function initTilt() {
  if (!finePointer || reduceMotion) return;
  for (const card of $$('[data-tilt]')) {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${py * -6}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  }
}

function initReveal() {
  const items = $$('.reveal, .step');
  if (!('IntersectionObserver' in window) || reduceMotion) return items.forEach(el => el.classList.add('visible'));
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  }, { threshold: .14, rootMargin: '0px 0px -40px 0px' });
  items.forEach(el => io.observe(el));
}

/* ---------- Header, progress bar, menu ---------- */
function initHeader() {
  const header = $('.site-header');
  const progress = $('.progress');
  let last = scrollY, ticking = false;
  const update = () => {
    const y = scrollY;
    header.classList.toggle('scrolled', y > 20);
    header.classList.toggle('hide', y > 400 && y > last && !document.body.classList.contains('menu-open'));
    last = y;
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  // Highlight the nav link for the section in view
  const links = $$('.nav a[href^="#"]');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + entry.target.id)));
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }
}

function initMenu() {
  const btn = $('.menu-btn');
  const menu = $('.mobile-menu');
  if (!btn || !menu) return;
  const set = open => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
    menu.inert = !open;
    document.body.classList.toggle('menu-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) $('a', menu)?.focus({ preventScroll: true });
  };
  menu.inert = true;
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); }
  });
  matchMedia('(min-width: 861px)').addEventListener('change', e => { if (e.matches) set(false); });
}

/* ---------- Hero: headline slider + 3D glass mark ---------- */
function initHero() {
  const scene = $('.hero-scene');
  const slides = $$('.hero-slide');
  const dots = $$('.slide-dots button');
  const bar = $('.slide-progress i');
  if (!scene) return;

  // Give the logo tile thickness: stacked slices behind the untouched logo image
  const tile = $('.logo-tile', scene);
  if (tile) {
    const frag = document.createDocumentFragment();
    for (let i = 16; i >= 1; i--) {
      const slice = document.createElement('span');
      slice.className = 'slice';
      slice.style.setProperty('--z', i * 2.5);
      slice.style.setProperty('--shade', i / 16);
      frag.append(slice);
    }
    tile.prepend(frag);
  }

  let index = 0, timer;
  const go = next => {
    index = (next + slides.length) % slides.length;
    slides.forEach((s, i) => { s.classList.toggle('active', i === index); s.setAttribute('aria-hidden', String(i !== index)); });
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === index)));
    scene.dataset.slide = index;
    if (bar) { bar.classList.remove('run'); void bar.offsetWidth; if (!reduceMotion) bar.classList.add('run'); }
    clearTimeout(timer);
    if (!reduceMotion) timer = setTimeout(() => go(index + 1), 6000);
  };
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  // Pause autoplay while the hero is hovered or off screen
  const hero = $('.hero');
  hero?.addEventListener('pointerenter', () => { clearTimeout(timer); bar?.style.setProperty('animation-play-state', 'paused'); });
  hero?.addEventListener('pointerleave', () => { bar?.style.removeProperty('animation-play-state'); go(index); });
  if (slides.length) go(0);

  // Mouse parallax on the glass mark
  const wrap = $('.glass-wrap', scene);
  if (wrap && finePointer && !reduceMotion) {
    hero.addEventListener('pointermove', e => {
      const px = e.clientX / innerWidth - .5;
      const py = e.clientY / innerHeight - .5;
      wrap.style.setProperty('--ry', `${-28 + px * 26}deg`);
      wrap.style.setProperty('--rx', `${12 - py * 18}deg`);
    });
    hero.addEventListener('pointerleave', () => { wrap.style.removeProperty('--ry'); wrap.style.removeProperty('--rx'); });
  }
}

/* ---------- Enquiry form → WhatsApp ---------- */
function initEnquiry() {
  const form = $('#enquiry');
  if (!form) return;
  // Prefill from links such as contact.html?service=Booking%20system
  const params = new URLSearchParams(location.search);
  const select = $('[name=service]', form);
  const wanted = params.get('service');
  if (select && wanted && [...select.options].some(o => o.value === wanted)) select.value = wanted;
  if (params.get('topic')) $('[name=topic]', form).value = params.get('topic').slice(0, 180);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const status = $('.form-status', form);
    const invalid = $$('[required]', form).filter(f => !f.value.trim());
    if (invalid.length) {
      invalid.forEach(f => {
        const field = f.closest('.field');
        field.classList.remove('shake'); void field.offsetWidth; field.classList.add('shake');
      });
      status.textContent = 'Please fill in the highlighted fields.';
      invalid[0].focus();
      return;
    }
    const data = new FormData(form);
    const val = key => (data.get(key) || '').toString().trim();
    const lines = [`Hi Dev Boyz, my name is ${val('name')}.`, '', `Project: ${val('topic')}`, `Service: ${val('service')}`];
    if (form.dataset.kind === 'company') {
      lines.push(`Budget: ${val('budget') || 'To discuss'}`, `Target launch: ${val('timeline') || 'To discuss'}`);
    }
    lines.push(`Details: ${val('requirements') || 'To discuss'}`, '', form.dataset.kind === 'company'
      ? 'Please let me know the next steps and a suitable quote.'
      : 'Please share the session scope, price and availability.');
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    status.textContent = 'Your message is ready in WhatsApp. Review it and tap Send.';
  });
  form.addEventListener('animationend', e => e.target.closest('.field')?.classList.remove('shake'));
}

/* ---------- Team rail: arrows, drag to scroll, progress, edge fade ---------- */
function initRail() {
  const row = $('.team-row');
  if (!row) return;
  const prev = $('.rail-prev'), next = $('.rail-next'), bar = $('.rail-progress i');
  const step = () => (row.querySelector('.person')?.getBoundingClientRect().width || 280) + 20;
  const update = () => {
    const max = row.scrollWidth - row.clientWidth;
    const pos = row.scrollLeft;
    prev.disabled = pos <= 2;
    next.disabled = pos >= max - 2;
    row.classList.toggle('at-end', pos >= max - 2);
    const visible = max > 0 ? row.clientWidth / row.scrollWidth : 1;
    bar.style.transform = `translateX(${max > 0 ? (pos / max) * (1 - visible) * 100 : 0}%) scaleX(${visible})`;
    $('.rail-controls').hidden = max <= 2;
  };
  prev.addEventListener('click', () => row.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
  next.addEventListener('click', () => row.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
  row.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  addEventListener('resize', update);
  row.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
  });
  // Drag with the mouse on desktop (touch already swipes natively)
  if (finePointer) {
    let startX = 0, startLeft = 0, moved = false, down = false;
    row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; startX = e.clientX; startLeft = row.scrollLeft; });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { moved = true; row.classList.add('dragging'); }
      if (moved) row.scrollLeft = startLeft - dx;
    });
    addEventListener('pointerup', () => { down = false; setTimeout(() => row.classList.remove('dragging'), 0); });
    row.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    row.dataset.cursor = 'Drag';
  }
  update();
}

/* ---------- Footer year ---------- */
function initYear() { $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); }); }

initTheme();
initIntro();
initCursor();
initRipples();
initMagnetic();
initTilt();
initReveal();
initHeader();
initMenu();
initHero();
initEnquiry();
initRail();
initYear();
