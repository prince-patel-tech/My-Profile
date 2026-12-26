/* ==========================================================================
   KeyDrift — Live Game Top 10 Leaderboard
   Connects strictly read-only to KeyDrift's PUBLIC Supabase endpoint
   (RLS-protected anon/publishable key from Prince's public Prince-Typing repo).
   ZERO fake users. ZERO localStorage mock scores. Honest status reporting.
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  P.keydriftBoard = {
    async fetchTop10(cfg, period = 'all') {
      if (!cfg?.supabaseUrl || !cfg?.supabasePublishableKey) {
        return { state: 'unconfigured', rows: [] };
      }
      const base = cfg.supabaseUrl.replace(/\/$/, '');
      const headers = {
        apikey: cfg.supabasePublishableKey,
        Authorization: `Bearer ${cfg.supabasePublishableKey}`,
        'Content-Type': 'application/json'
      };

      // Primary: RPC get_leaderboard({ period, max_rows: 10 })
      try {
        const res = await fetch(`${base}/rest/v1/rpc/get_leaderboard`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ period, max_rows: 10 })
        });
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows)) return { state: 'live', rows, source: 'Supabase RPC' };
        }
      } catch (_) {}

      // Secondary read-only public view fallback
      if (period === 'all') {
        try {
          const res = await fetch(`${base}/rest/v1/leaderboard_public?order=best_wpm.desc,best_accuracy.desc,wins.desc&limit=10`, {
            method: 'GET',
            headers
          });
          if (res.ok) {
            const rows = await res.json();
            if (Array.isArray(rows)) return { state: 'live', rows, source: 'Supabase Public View' };
          }
        } catch (_) {}
      }

      return { state: 'error', rows: [] };
    },

    render(result, cfg) {
      const statusEl = document.getElementById('kdStatus');
      const podiumEl = document.getElementById('kdPodium');
      const bodyEl = document.getElementById('kdTableBody');
      const noteEl = document.getElementById('kdEmptyNote');
      if (!statusEl || !bodyEl) return;

      statusEl.className = 'kd-status';

      if (result.state === 'unconfigured') {
        statusEl.innerHTML = '<span class="kd-status__dot"></span><span>Supabase backend not configured yet</span>';
        if (podiumEl) podiumEl.innerHTML = '';
        bodyEl.innerHTML = `<tr><td colspan="7" class="kd-empty">Live rankings require KeyDrift’s public Supabase URL and publishable key inside <code>content/profile.json</code>. Play KeyDrift directly while rankings are configured.</td></tr>`;
        if (noteEl) noteEl.hidden = true;
        return;
      }

      if (result.state === 'error') {
        statusEl.classList.add('kd-status--error');
        statusEl.innerHTML = '<span class="kd-status__dot"></span><span>Unable to reach live KeyDrift server</span>';
        if (podiumEl) podiumEl.innerHTML = '';
        bodyEl.innerHTML = `<tr><td colspan="7" class="kd-empty">Could not fetch real-time rankings right now (offline or blocked by network/CORS). No placeholder scores are shown. Click <strong>Refresh</strong> to retry or play KeyDrift directly.</td></tr>`;
        if (noteEl) noteEl.hidden = true;
        return;
      }

      const rows = result.rows || [];
      statusEl.classList.add('kd-status--live');
      const countText = `${rows.length} real player${rows.length === 1 ? '' : 's'} ranked · Live (${result.source})`;
      statusEl.innerHTML = `<span class="kd-status__dot"></span><span>${P.esc(countText)}</span>`;

      if (rows.length === 0) {
        if (podiumEl) podiumEl.innerHTML = '';
        bodyEl.innerHTML = `<tr><td colspan="7" class="kd-empty">No races recorded for this period yet. Race on KeyDrift to claim Rank #1!</td></tr>`;
        if (noteEl) noteEl.hidden = true;
        return;
      }

      // Top 3 special recognition (strictly for real existing players)
      if (podiumEl) {
        const top3 = rows.slice(0, 3);
        podiumEl.innerHTML = top3.map((r, i) => {
          const rank = i + 1;
          const display = r.display_name || r.username || 'Player';
          const av = (r.avatar || display).slice(0, 2).toUpperCase();
          const acc = Number(r.accuracy ?? r.best_accuracy ?? r.avg_accuracy ?? 0);
          return `
            <div class="panel kd-podium-card kd-podium-card--${rank}">
              <div class="kd-avatar" aria-hidden="true">${P.esc(av)}</div>
              <div style="min-width:0;">
                <div class="kd-rank-badge">#${rank} ${rank === 1 ? '· CHAMPION' : rank === 2 ? '· RUNNER-UP' : '· PODIUM'}</div>
                <div style="font-family:var(--font-heading); font-weight:700; font-size:1rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${P.esc(display)}</div>
                <div class="mono-label" style="margin-top:0.2rem;">${Number(r.best_wpm || 0)} WPM · ${acc.toFixed(1)}% · ${Number(r.wins || 0)} Wins</div>
              </div>
            </div>
          `;
        }).join('');
      }

      const tableRows = rows.slice(0, 10).map((r, i) => {
        const rank = i + 1;
        const display = r.display_name || r.username || 'Player';
        const handle = r.username ? `@${r.username}` : '';
        const av = (r.avatar || display).slice(0, 2).toUpperCase();
        const bestWpm = Number(r.best_wpm || 0);
        const avgWpm = Number(r.avg_wpm || 0);
        const acc = Number(r.accuracy ?? r.avg_accuracy ?? r.best_accuracy ?? 0);
        const races = Number(r.total_races || 0);
        const wins = Number(r.wins || 0);
        return `
          <tr>
            <td><strong style="font-family:var(--font-mono); color:${rank <= 3 ? 'var(--accent)' : 'var(--ink)'};">#${rank}</strong></td>
            <td>
              <div class="kd-player-cell">
                <span class="kd-avatar" aria-hidden="true">${P.esc(av)}</span>
                <div>
                  <strong>${P.esc(display)}</strong>
                  ${handle ? `<div class="mono-label" style="font-size:0.62rem;">${P.esc(handle)}</div>` : ''}
                </div>
              </div>
            </td>
            <td><strong>${bestWpm} WPM</strong></td>
            <td>${acc.toFixed(1)}%</td>
            <td>${races} races · Avg ${avgWpm}</td>
            <td>${wins}</td>
            <td><span class="tag ${rank <= 3 ? 'tag--accent' : ''}">${rank === 1 ? 'Champion' : rank <= 3 ? 'Top 3' : 'Ranked'}</span></td>
          </tr>
        `;
      });

      bodyEl.innerHTML = tableRows.join('');
      if (noteEl) {
        if (rows.length < 10) {
          noteEl.hidden = false;
          noteEl.innerHTML = `Showing all <strong>${rows.length}</strong> genuine player account${rows.length === 1 ? '' : 's'} currently synced from KeyDrift’s database. Slots #${rows.length + 1}–#10 are open — <a href="${P.safeUrl(cfg.playUrl)}" target="_blank" rel="noopener noreferrer"><strong>race on KeyDrift</strong></a> to claim your spot on the live board. No fake accounts or test scores are ever inserted.`;
        } else {
          noteEl.hidden = true;
        }
      }
    },

    init(cfg) {
      let currentPeriod = 'all';
      const refresh = async () => {
        const statusEl = document.getElementById('kdStatus');
        if (statusEl) statusEl.innerHTML = '<span class="kd-status__dot"></span><span>Loading live KeyDrift standings…</span>';
        const res = await P.keydriftBoard.fetchTop10(cfg, currentPeriod);
        P.keydriftBoard.render(res, cfg);
      };

      document.querySelectorAll('[data-kd-period]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentPeriod = btn.dataset.kdPeriod;
          document.querySelectorAll('[data-kd-period]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
          refresh();
        });
      });
      document.getElementById('kdRefreshBtn')?.addEventListener('click', refresh);

      // Load lazily when near viewport to avoid unnecessary initial requests
      const section = document.getElementById('keydrift');
      if (section && 'IntersectionObserver' in window) {
        let loaded = false;
        const obs = new IntersectionObserver((entries) => {
          if (entries.some(e => e.isIntersecting) && !loaded) {
            loaded = true;
            obs.disconnect();
            refresh();
          }
        }, { rootMargin: '250px' });
        obs.observe(section);
      } else {
        refresh();
      }
    }
  };
})(window.Portfolio);
