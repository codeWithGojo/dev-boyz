'use strict';
/* Project topic catalogue: search, field filter, shortlist (saved in this browser), paging and topic dialog. */
(() => {
  const q = s => document.querySelector(s);
  const PAGE_SIZE = 12;
  const SHORTLIST_KEY = 'devboyz-shortlist';
  const HARDWARE = ['IoT and smart systems', 'Computer Engineering'];
  const DATA_HEAVY = ['AI and machine learning'];
  const DATA_KEYWORDS = /predict|recognition|detection|recommend|classif|forecast|sentiment/i;

  const els = {
    search: q('#search'), category: q('#category'), view: q('#view'), clear: q('#clear'),
    grid: q('#project-grid'), count: q('#result-count'), pagination: q('#pagination'), heading: q('#catalogue-heading'),
    dialog: q('#project-dialog'), dTitle: q('#dialog-title'), dCategory: q('#dialog-category'), dNote: q('#special-note'), dEnquire: q('#project-enquiry'),
  };

  let projects = [];
  let page = 1;
  let saved = new Set();
  try {
    const value = JSON.parse(localStorage.getItem(SHORTLIST_KEY) || '[]');
    if (Array.isArray(value)) saved = new Set(value.filter(Number.isInteger));
  } catch {}

  const persist = () => { try { localStorage.setItem(SHORTLIST_KEY, JSON.stringify([...saved])); } catch {} };
  const usesHardware = p => HARDWARE.includes(p.category);
  const usesData = p => DATA_HEAVY.includes(p.category) || DATA_KEYWORDS.test(p.title);
  const symbol = p => (usesHardware(p) ? '◉' : DATA_HEAVY.includes(p.category) ? '✳' : '{ }');

  function filtered() {
    const term = els.search.value.trim().toLowerCase();
    return projects.filter(p =>
      (!term || `${p.title} ${p.category}`.toLowerCase().includes(term)) &&
      (!els.category.value || p.category === els.category.value) &&
      (els.view.value !== 'saved' || saved.has(p.id)));
  }

  function card(p, i) {
    const el = document.createElement('article');
    el.className = 'topic-card';
    el.style.setProperty('--i', i);
    el.innerHTML = `
      <div class="topic-top"><span class="topic-symbol" aria-hidden="true">${symbol(p)}</span><span class="mono">DB / ${String(p.id).padStart(3, '0')}</span></div>
      <p class="topic-cat"></p>
      <h3></h3>
      <div class="topic-actions">
        <button class="link-arrow topic-open" type="button">View topic ↗</button>
        <button class="star" type="button" aria-pressed="${saved.has(p.id)}"><span aria-hidden="true">${saved.has(p.id) ? '★' : '☆'}</span></button>
      </div>`;
    el.querySelector('.topic-cat').textContent = p.category;
    el.querySelector('h3').textContent = p.title;
    const open = el.querySelector('.topic-open');
    open.setAttribute('aria-label', `View topic: ${p.title}`);
    open.addEventListener('click', () => openProject(p));
    const star = el.querySelector('.star');
    star.setAttribute('aria-label', `${saved.has(p.id) ? 'Remove from' : 'Add to'} shortlist: ${p.title}`);
    star.addEventListener('click', () => toggleShortlist(p, star));
    return el;
  }

  function render() {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    page = Math.min(page, pages);
    const savedView = els.view.value === 'saved';
    els.count.textContent = `${list.length} project ${list.length === 1 ? 'topic' : 'topics'}${savedView ? ' in your shortlist' : ''}`;
    els.grid.replaceChildren();
    els.grid.setAttribute('aria-busy', 'false');
    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = savedView && !saved.size ? 'Your shortlist is empty. Tap the star on any topic to save it.' : 'No topics match. Try another word or reset the filters.';
      els.grid.append(empty);
    }
    list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).forEach((p, i) => els.grid.append(card(p, i)));

    els.pagination.replaceChildren();
    if (pages > 1) {
      const make = (text, delta, disabled) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn ghost small'; b.textContent = text; b.disabled = disabled;
        b.addEventListener('click', () => { page += delta; render(); els.heading.focus({ preventScroll: true }); els.heading.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
        return b;
      };
      const label = document.createElement('span');
      label.className = 'mono';
      label.textContent = `${page} / ${pages}`;
      els.pagination.append(make('← Previous', -1, page === 1), label, make('Next →', 1, page === pages));
    }
  }

  function toggleShortlist(p, button) {
    const isSaved = !saved.has(p.id);
    isSaved ? saved.add(p.id) : saved.delete(p.id);
    persist();
    if (els.view.value === 'saved') {
      const buttons = [...els.grid.querySelectorAll('.star')];
      const index = buttons.indexOf(button);
      render();
      const next = els.grid.querySelectorAll('.star');
      (next[Math.min(index, next.length - 1)] || els.view).focus();
      return;
    }
    button.setAttribute('aria-pressed', String(isSaved));
    button.setAttribute('aria-label', `${isSaved ? 'Remove from' : 'Add to'} shortlist: ${p.title}`);
    button.firstElementChild.textContent = isSaved ? '★' : '☆';
    button.classList.remove('pop'); void button.offsetWidth; button.classList.add('pop');
  }

  function openProject(p) {
    els.dTitle.textContent = p.title;
    els.dCategory.textContent = p.category;
    els.dNote.textContent = usesHardware(p)
      ? 'Hardware requirements and costs are confirmed separately.'
      : usesData(p) ? 'Think about how you will document your dataset and evaluate the model.' : '';
    els.dNote.hidden = !els.dNote.textContent;
    els.dEnquire.onclick = event => {
      event.preventDefault();
      q('#enquiry [name=topic]').value = p.title;
      els.dialog.close();
      q('#contact').scrollIntoView({ behavior: 'smooth' });
      q('#enquiry [name=name]').focus({ preventScroll: true });
    };
    els.dialog.showModal();
  }

  q('.dialog-close').addEventListener('click', () => els.dialog.close());
  els.dialog.addEventListener('click', e => { if (e.target === els.dialog) els.dialog.close(); });

  els.search.addEventListener('input', () => { page = 1; render(); });
  els.category.addEventListener('change', () => { page = 1; render(); });
  els.view.addEventListener('change', () => { page = 1; render(); });
  els.clear.addEventListener('click', () => { els.search.value = ''; els.category.value = ''; els.view.value = 'all'; page = 1; render(); });

  fetch('projects.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => {
      if (!Array.isArray(data)) throw new Error('Bad data');
      projects = data;
      for (const category of new Set(projects.map(p => p.category))) {
        const option = document.createElement('option');
        option.value = option.textContent = category;
        els.category.append(option);
      }
      const field = new URLSearchParams(location.search).get('field');
      if (field && projects.some(p => p.category === field)) els.category.value = field;
      render();
    })
    .catch(() => {
      els.grid.setAttribute('aria-busy', 'false');
      els.grid.innerHTML = '<p class="empty">The catalogue could not load. Refresh the page, or message us on WhatsApp for the topic list.</p>';
      els.count.textContent = 'Catalogue unavailable';
    });
})();
