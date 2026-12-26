/* ==========================================================================
   Blog Guides & Honest Secure Serverless AI Lab
   Zero hardcoded API keys! Calls profile.aiBackendUrl if configured.
   Never fabricates fake AI results or fake Google Search grounding.
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  P.blogAi = {
    init(blogData, profile) {
      const grid = document.getElementById('blogGrid');
      const filterBar = document.getElementById('blogFilterBar');
      const aiStatus = document.getElementById('aiStatusTag');
      const aiForm = document.getElementById('aiLabForm');
      const aiInput = document.getElementById('aiLabInput');
      const aiOut = document.getElementById('aiLabOutput');
      const aiSubmit = document.getElementById('aiLabSubmit');
      const posts = Array.isArray(blogData?.posts) ? blogData.posts : [];
      const cats = Array.isArray(blogData?.categories) ? blogData.categories : ['All'];
      let activeCat = 'All';
      let activeTask = 'scope';

      function renderFilters() {
        if (!filterBar) return;
        filterBar.innerHTML = cats.map(c => `<button type="button" class="filter-btn" data-blog-cat="${P.esc(c)}" aria-pressed="${c === activeCat}">${P.esc(c)}</button>`).join('');
      }

      function renderPosts() {
        if (!grid) return;
        const items = activeCat === 'All' ? posts : posts.filter(p => p.category === activeCat);
        grid.innerHTML = items.map(p => `
          <article class="panel blog-card">
            <div>
              <div style="display:flex; justify-content:space-between; gap:0.5rem; align-items:center;">
                <span class="tag tag--accent">${P.esc(p.category)}</span>
                <span class="mono-label">${P.esc(p.date)} · ${P.esc(p.readTime || '3 min')}</span>
              </div>
              <h3 class="blog-card__title">${P.esc(p.title)}</h3>
              <p class="blog-card__excerpt">${P.esc(p.excerpt)}</p>
            </div>
            <button type="button" class="btn btn--sm" data-read-post="${P.esc(p.id)}" style="align-self:flex-start;">Read Guide →</button>
          </article>
        `).join('');
      }

      function openPost(id) {
        const post = posts.find(p => p.id === id);
        if (!post) return;
        const modal = document.getElementById('genericModal');
        const title = document.getElementById('genericModalTitle');
        const body = document.getElementById('genericModalBody');
        if (!modal || !body) return;
        if (title) title.textContent = post.title;
        body.innerHTML = `
          <div style="display:flex; gap:0.5rem; align-items:center; margin-bottom:1.1rem;">
            <span class="tag tag--accent">${P.esc(post.category)}</span>
            <span class="mono-label">${P.esc(post.date)} · ${P.esc(post.readTime || '')}</span>
          </div>
          <div style="display:grid; gap:0.9rem; font-size:0.96rem; line-height:1.7; color:var(--ink-secondary);">
            ${(post.content || []).map(par => `<p style="margin:0;">${P.esc(par)}</p>`).join('')}
          </div>
        `;
        P.openModal(modal);
      }

      filterBar?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-blog-cat]');
        if (!btn) return;
        activeCat = btn.dataset.blogCat;
        renderFilters();
        renderPosts();
      });
      grid?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-read-post]');
        if (btn) openPost(btn.dataset.readPost);
      });

      // Honest AI backend status
      const endpoint = (profile?.aiBackendUrl || '').trim();
      const configured = /^https:\/\//i.test(endpoint);
      if (aiStatus) {
        aiStatus.className = `tag ${configured ? 'tag--live' : 'tag--warn'}`;
        aiStatus.textContent = configured ? 'Secure Serverless AI Connected' : 'Serverless AI Endpoint Not Configured';
      }

      const placeholders = {
        scope: 'Describe your website, calculator, or Excel workflow idea…',
        'study-note': 'Enter a C programming, Excel + AI, or Web Dev topic…',
        'job-match': 'Paste a job description or freelance brief to compare against Prince’s verified profile…',
        assistant: 'Ask a question about Prince Patel’s projects, certificates, or experience…'
      };

      document.querySelectorAll('[data-ai-task]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeTask = btn.dataset.aiTask;
          document.querySelectorAll('[data-ai-task]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
          if (aiInput) aiInput.placeholder = placeholders[activeTask] || placeholders.scope;
          if (aiOut) aiOut.hidden = true;
        });
      });

      aiForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!aiOut || !aiInput) return;
        const prompt = aiInput.value.trim();
        if (!prompt) {
          aiOut.hidden = false;
          aiOut.textContent = 'Please enter a short prompt first.';
          return;
        }
        if (!configured) {
          aiOut.hidden = false;
          aiOut.textContent =
            'Configuration required: Live Gemini AI tools are intentionally disabled on the static frontend so no private API key is ever exposed.\n\n' +
            'To activate this feature securely:\n' +
            '1. Deploy `api-example/gemini.js` to Vercel or Cloudflare Workers.\n' +
            '2. Store `GEMINI_API_KEY` in the host’s Environment Variables (never inside GitHub or HTML).\n' +
            '3. Add your HTTPS proxy URL to `content/profile.json` → `"aiBackendUrl"`.\n\n' +
            'Meanwhile, you can send your project question directly to Prince via WhatsApp (+91 7268842331) or the Contact Brief form below.';
          return;
        }

        if (aiSubmit) aiSubmit.disabled = true;
        aiOut.hidden = false;
        aiOut.textContent = 'Contacting secure AI backend…';
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ task: activeTask, prompt })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
          aiOut.textContent = data.reply || 'Empty response received from backend.';
        } catch (err) {
          aiOut.textContent = `Could not reach the configured AI backend (${err.message}). No simulated output was generated.`;
        } finally {
          if (aiSubmit) aiSubmit.disabled = false;
        }
      });

      renderFilters();
      renderPosts();
    }
  };
})(window.Portfolio);
