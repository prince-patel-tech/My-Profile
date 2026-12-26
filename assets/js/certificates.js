/* ==========================================================================
   Certifications, Masterclasses & Awards Renderer
   Driven strictly by content/certificates.json — add new PDFs with zero HTML edits.
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  P.certificates = {
    init(data) {
      const grid = document.getElementById('certsGrid');
      const filterBar = document.getElementById('certsFilterBar');
      const summaryEl = document.getElementById('certsSummary');
      const noteEl = document.getElementById('certsNote');
      if (!grid || !data) return;

      const list = Array.isArray(data.certificates) ? data.certificates : [];
      if (noteEl && data.summaryNote) noteEl.textContent = data.summaryNote;
      const cats = Array.isArray(data.categories) ? data.categories : ['All'];
      let activeCat = 'All';

      if (summaryEl) {
        const awardCount = list.filter(c => c.type === 'Award').length;
        const supportCount = list.reduce((acc, c) => acc + (c.supportingDocuments?.length || 0), 0);
        const issuerCount = new Set(list.map(c => c.issuer.split('(')[0].trim())).size;
        summaryEl.innerHTML = `
          <div class="panel cert-summary__box"><div class="cert-summary__num">${list.length}</div><div class="cert-summary__lbl">Unique Credentials &amp; Awards</div></div>
          <div class="panel cert-summary__box"><div class="cert-summary__num">${issuerCount}</div><div class="cert-summary__lbl">Issuing Institutions</div></div>
          <div class="panel cert-summary__box"><div class="cert-summary__num">${supportCount}</div><div class="cert-summary__lbl">Linked Supporting Docs</div></div>
          <div class="panel cert-summary__box"><div class="cert-summary__num">${awardCount}</div><div class="cert-summary__lbl">Competition Award</div></div>
        `;
      }

      function renderFilters() {
        if (!filterBar) return;
        filterBar.innerHTML = cats.map(cat => {
          const cnt = cat === 'All' ? list.length : list.filter(c => c.category === cat).length;
          return `<button type="button" class="filter-btn" data-cert-cat="${P.esc(cat)}" aria-pressed="${cat === activeCat}">${P.esc(cat)} (${cnt})</button>`;
        }).join('');
      }

      function renderGrid() {
        const items = activeCat === 'All' ? list : list.filter(c => c.category === activeCat);
        grid.innerHTML = items.map(c => {
          const pdf = P.safeUrl(c.pdfPath);
          const thumb = P.safeUrl(c.thumbnailPath);
          const verify = P.safeUrl(c.verificationUrl);
          const isExpired = /expired/i.test(c.issueDate || '') || /expired/i.test(c.scoreBadge || '');
          return `
            <article class="panel cert-card">
              <button type="button" class="cert-card__thumb" data-cert-preview="${P.esc(c.id)}" aria-label="Preview PDF certificate: ${P.esc(c.title)}">
                ${thumb
                  ? `<img src="${thumb}" alt="Thumbnail of ${P.esc(c.title)}" loading="lazy" decoding="async">`
                  : `<span class="mono-label">PDF Document</span>`}
              </button>
              <div class="cert-card__body">
                <div class="cert-card__badges">
                  <span class="tag">${P.esc(c.type || 'Certificate')}</span>
                  ${c.scoreBadge ? `<span class="tag ${isExpired ? 'tag--warn' : 'tag--accent'}">${P.esc(c.scoreBadge)}</span>` : ''}
                </div>
                <h3 class="cert-card__title">${P.esc(c.title)}</h3>
                <p class="cert-card__issuer">${P.esc(c.issuer)}</p>
                <p class="cert-card__date">${P.esc(c.issueDate || 'Date not listed on document')} · ${P.esc(c.category)}</p>
                <p class="cert-card__desc">${P.esc(c.description)}</p>
                ${c.credentialId ? `<div class="cert-card__id">ID: ${P.esc(c.credentialId)}</div>` : ''}
                <div class="cert-card__actions">
                  <button type="button" class="btn btn--primary btn--sm" data-cert-preview="${P.esc(c.id)}">Preview PDF</button>
                  <a href="${pdf}" download class="btn btn--sm">Download PDF</a>
                  ${verify ? `<a href="${verify}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm">Verify ↗</a>` : ''}
                </div>
                ${(c.supportingDocuments && c.supportingDocuments.length > 0)
                  ? `<div class="cert-card__support">${c.supportingDocuments.map((s, si) => `<button type="button" data-support-cert="${P.esc(c.id)}" data-support-idx="${si}">+ ${P.esc(s.label)}</button>`).join('')}</div>`
                  : ''}
              </div>
            </article>
          `;
        }).join('');
      }

      filterBar?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cert-cat]');
        if (!btn) return;
        activeCat = btn.dataset.certCat;
        renderFilters();
        renderGrid();
      });

      grid.addEventListener('click', (e) => {
        const prevBtn = e.target.closest('[data-cert-preview]');
        if (prevBtn) {
          const item = list.find(c => c.id === prevBtn.dataset.certPreview);
          if (item && P.pdfViewer) {
            P.pdfViewer.open({ title: item.title, pdfPath: item.pdfPath, thumbnailPath: item.thumbnailPath });
          }
          return;
        }
        const supBtn = e.target.closest('[data-support-cert]');
        if (supBtn) {
          const item = list.find(c => c.id === supBtn.dataset.supportCert);
          const sup = item?.supportingDocuments?.[Number(supBtn.dataset.supportIdx)];
          if (sup && P.pdfViewer) {
            P.pdfViewer.open({ title: `${item.title} — ${sup.label}`, pdfPath: sup.pdfPath, thumbnailPath: '' });
          }
        }
      });

      renderFilters();
      renderGrid();
    }
  };
})(window.Portfolio);
