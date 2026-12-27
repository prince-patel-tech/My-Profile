/* ==========================================================================
   Projects Section Renderer & Case Study Modal
   Reads strictly from content/projects.json (verified GitHub repos only).
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  P.projects = {
    init(data) {
      const grid = document.getElementById('projectsGrid');
      const filterBar = document.getElementById('projectsFilterBar');
      const archiveEl = document.getElementById('archiveReposList');
      const ghAllBtn = document.getElementById('exploreAllGithubBtn');
      if (!grid || !data) return;

      const list = Array.isArray(data.projects) ? data.projects : [];
      if (ghAllBtn && data.githubProfileUrl) ghAllBtn.href = P.safeUrl(data.githubProfileUrl);

      const categories = ['Featured', 'All', ...new Set(list.map(p => p.category).filter(Boolean))];
      let activeCat = 'Featured';

      function renderFilters() {
        if (!filterBar) return;
        filterBar.innerHTML = categories.map(cat => {
          const count = cat === 'Featured' ? list.filter(p => p.featured).length :
                        cat === 'All' ? list.length :
                        list.filter(p => p.category === cat).length;
          return `<button type="button" class="filter-btn" data-proj-cat="${P.esc(cat)}" aria-pressed="${cat === activeCat}">${P.esc(cat)} (${count})</button>`;
        }).join('');
      }

      function renderGrid() {
        const items = activeCat === 'Featured' ? list.filter(p => p.featured) :
                      activeCat === 'All' ? list :
                      list.filter(p => p.category === activeCat);

        grid.innerHTML = items.map(p => {
          const liveHref = P.safeUrl(p.liveUrl);
          const repoHref = P.safeUrl(p.repoUrl);
          const imgSrc = P.safeUrl(p.imagePath);
          const toneClass = p.statusTone === 'live' ? 'tag--live' : 'tag--warn';

          return `
            <article class="panel project-card">
              <div class="project-card__media">
                ${imgSrc
                  ? `<img src="${imgSrc}" alt="${P.esc(p.name)} screenshot" loading="lazy" decoding="async" width="960" height="600">`
                  : `<div class="project-card__placeholder"><span>${P.esc(p.status)}<br>${P.esc(p.category)}</span></div>`}
              </div>
              <div class="project-card__body">
                <div class="project-card__top">
                  <span class="mono-label">${P.esc(p.category)}</span>
                  <span class="tag ${toneClass}">${P.esc(p.status)}</span>
                </div>
                <h3 class="project-card__title">${P.esc(p.name)}</h3>
                <p class="project-card__desc">${P.esc(p.summary)}</p>
                <div class="project-card__tech">
                  ${(p.tech || []).map(t => `<span class="tag">${P.esc(t)}</span>`).join('')}
                </div>
                <div class="project-card__actions">
                  ${liveHref
                    ? `<a href="${liveHref}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">Live Demo ↗</a>`
                    : `<span class="tag tag--warn" style="padding:0.45rem 0.65rem;">Source Code Available</span>`}
                  ${repoHref
                    ? `<a href="${repoHref}" target="_blank" rel="noopener noreferrer" class="btn btn--sm">GitHub</a>`
                    : ''}
                  ${p.detailPage
                    ? `<a href="${P.safeUrl(p.detailPage)}" class="btn btn--sm">Project Page</a>`
                    : ''}
                  ${p.caseStudy
                    ? `<button type="button" class="btn btn--ghost btn--sm" data-case-study="${P.esc(p.id)}">Quick View</button>`
                    : ''}
                </div>
              </div>
            </article>
          `;
        }).join('');
      }

      function openCaseStudy(id) {
        const p = list.find(x => x.id === id);
        if (!p || !p.caseStudy) return;
        const modal = document.getElementById('genericModal');
        const title = document.getElementById('genericModalTitle');
        const body = document.getElementById('genericModalBody');
        if (!modal || !body) return;
        if (title) title.textContent = p.name;
        const liveHref = P.safeUrl(p.liveUrl);
        const repoHref = P.safeUrl(p.repoUrl);
        body.innerHTML = `
          <div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-bottom:1rem;">
            <span class="tag ${p.statusTone === 'live' ? 'tag--live' : 'tag--warn'}">${P.esc(p.status)}</span>
            ${(p.tech || []).map(t => `<span class="tag">${P.esc(t)}</span>`).join('')}
          </div>
          ${p.imagePath ? `<img src="${P.safeUrl(p.imagePath)}" alt="${P.esc(p.name)}" style="width:100%; border:1px solid var(--border); margin-bottom:1.1rem;">` : ''}
          <p style="margin:0 0 1rem; color:var(--ink-secondary);">${P.esc(p.summary)}</p>
          <div style="display:grid; gap:0.85rem;">
            <div class="why-item"><h3>Problem</h3><p>${P.esc(p.caseStudy.problem)}</p></div>
            <div class="why-item"><h3>Approach</h3><p>${P.esc(p.caseStudy.solution)}</p></div>
            ${p.caseStudy.notes ? `<div class="why-item"><h3>Engineering Notes</h3><p>${P.esc(p.caseStudy.notes)}</p></div>` : ''}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:0.55rem; margin-top:1.35rem; padding-top:1rem; border-top:1px solid var(--border);">
            ${liveHref ? `<a href="${liveHref}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">Open Live Demo ↗</a>` : ''}
            ${p.detailPage ? `<a href="${P.safeUrl(p.detailPage)}" class="btn btn--accent btn--sm">Full Project Page</a>` : ''}
            ${p.alternateLiveUrl ? `<a href="${P.safeUrl(p.alternateLiveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--sm">Alternate Live URL ↗</a>` : ''}
            ${repoHref ? `<a href="${repoHref}" target="_blank" rel="noopener noreferrer" class="btn btn--sm">GitHub Source ↗</a>` : ''}
          </div>
        `;
        P.openModal(modal);
      }

      if (archiveEl && Array.isArray(data.archiveRepos)) {
        archiveEl.innerHTML = data.archiveRepos.map(r => `
          <li>
            <a href="https://github.com/prince-patel-tech/${encodeURIComponent(r.name)}" target="_blank" rel="noopener noreferrer"><code>${P.esc(r.name)}</code></a>
            <span>— ${P.esc(r.note)}</span>
          </li>
        `).join('');
      }

      filterBar?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-proj-cat]');
        if (!btn) return;
        activeCat = btn.dataset.projCat;
        renderFilters();
        renderGrid();
      });

      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-case-study]');
        if (!btn) return;
        openCaseStudy(btn.dataset.caseStudy);
      });

      renderFilters();
      renderGrid();
    }
  };
})(window.Portfolio);
