/* ==========================================================================
   Product Posters & Sample Design Concepts Gallery
   Reads strictly from content/posters.json. Zero missing slots, zero fake quotes.
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  P.posters = {
    init(data, socials) {
      const grid = document.getElementById('postersGrid');
      const filterBar = document.getElementById('postersFilterBar');
      const noteEl = document.getElementById('postersNote');
      if (!grid || !data) return;

      const list = Array.isArray(data.posters) ? data.posters : [];
      if (noteEl && data.note) noteEl.textContent = data.note;
      const cats = Array.isArray(data.categories) ? data.categories : ['All'];
      let activeCat = 'All';
      let currentIdx = 0;
      let visibleList = list.slice();

      function renderFilters() {
        if (!filterBar) return;
        filterBar.innerHTML = cats.map(c => {
          const cnt = c === 'All' ? list.length : list.filter(x => x.category === c).length;
          return `<button type="button" class="filter-btn" data-poster-cat="${P.esc(c)}" aria-pressed="${c === activeCat}">${P.esc(c)} (${cnt})</button>`;
        }).join('');
      }

      function renderGrid() {
        visibleList = activeCat === 'All' ? list : list.filter(x => x.category === activeCat);
        grid.innerHTML = visibleList.map((p, idx) => {
          const isLand = p.aspect === 'landscape';
          const thumb = P.safeUrl(p.thumbnailPath || p.imagePath);
          const full = P.safeUrl(p.imagePath);
          return `
            <article class="panel poster-card">
              <button type="button" class="poster-card__media ${isLand ? 'poster-card__media--landscape' : ''}" data-poster-open="${idx}" aria-label="Preview ${P.esc(p.title)}">
                <img src="${thumb}" alt="${P.esc(p.title)} — ${P.esc(p.badge)}" loading="lazy" decoding="async">
              </button>
              <div class="poster-card__body">
                <div style="display:flex; flex-wrap:wrap; gap:0.35rem; align-items:center; justify-content:space-between;">
                  <span class="tag tag--accent">${P.esc(p.badge)}</span>
                  <span class="mono-label" style="font-size:0.62rem;">${P.esc(p.category)}</span>
                </div>
                <h3 class="poster-card__title">${P.esc(p.title)}</h3>
                <p class="poster-card__desc">${P.esc(p.description)}</p>
                <div class="poster-card__actions">
                  <button type="button" class="btn btn--primary btn--sm" data-poster-open="${idx}">Preview</button>
                  <a href="${full}" download class="btn btn--sm">Download</a>
                </div>
              </div>
            </article>
          `;
        }).join('');
      }

      function showLightbox(idx) {
        if (!visibleList.length) return;
        currentIdx = (idx + visibleList.length) % visibleList.length;
        const p = visibleList[currentIdx];
        const modal = document.getElementById('genericModal');
        const title = document.getElementById('genericModalTitle');
        const body = document.getElementById('genericModalBody');
        if (!modal || !body) return;
        if (title) title.textContent = `${p.title} (${currentIdx + 1}/${visibleList.length})`;
        const waNum = socials?.whatsappNumber || '917268842331';
        const waHref = `https://wa.me/${waNum}?text=${encodeURIComponent(`Hi Prince! I saw your sample poster concept "${p.title}" and would like to discuss a custom poster for my business.`)}`;
        body.innerHTML = `
          <div class="lightbox-layout">
            <div class="lightbox-img-wrap">
              <img src="${P.safeUrl(p.imagePath)}" alt="${P.esc(p.title)}">
            </div>
            <div style="display:flex; flex-direction:column; gap:0.9rem;">
              <span class="tag tag--accent" style="align-self:flex-start;">${P.esc(p.badge)}</span>
              <h3 style="margin:0; font-family:var(--font-heading); font-size:1.3rem;">${P.esc(p.title)}</h3>
              <p style="margin:0; color:var(--ink-secondary); font-size:0.92rem;">${P.esc(p.description)}</p>
              <p class="mono-label" style="line-height:1.5;">Concept disclosure: Artwork contains sample/placeholder contact details and is not a client testimonial.</p>
              <div style="display:flex; flex-wrap:wrap; gap:0.45rem;">
                <button type="button" class="btn btn--sm" data-lb-nav="-1">&larr; Previous</button>
                <button type="button" class="btn btn--sm" data-lb-nav="1">Next &rarr;</button>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:0.45rem; padding-top:0.85rem; border-top:1px solid var(--border);">
                <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn--accent btn--sm">Request Similar Design (WhatsApp)</a>
                <a href="${P.safeUrl(p.imagePath)}" download class="btn btn--sm">Download WebP</a>
              </div>
            </div>
          </div>
        `;
        if (modal.hidden) P.openModal(modal);
      }

      filterBar?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-poster-cat]');
        if (!btn) return;
        activeCat = btn.dataset.posterCat;
        renderFilters();
        renderGrid();
      });

      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-poster-open]');
        if (!btn) return;
        showLightbox(Number(btn.dataset.posterOpen));
      });

      document.getElementById('genericModalBody')?.addEventListener('click', (e) => {
        const nav = e.target.closest('[data-lb-nav]');
        if (!nav) return;
        showLightbox(currentIdx + Number(nav.dataset.lbNav));
      });

      renderFilters();
      renderGrid();
    }
  };
})(window.Portfolio);
