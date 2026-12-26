/* ==========================================================================
   16-Theme Design Studio Engine
   Pure CSS token switching via html[data-theme="..."] with persistence.
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  const STORAGE_KEY = 'prince_portfolio_theme_v2';
  const HC_KEY = 'prince_portfolio_high_contrast';

  const THEMES = [
    {
      id: 'editorial-ink',
      name: 'Editorial Ink',
      tag: 'Default',
      desc: 'Warm alabaster paper, ink black typography, Instrument Serif headings, and restrained burnt terracotta accent.',
      preview: { bg: '#F6F3EC', card: '#FFFFFF', border: '#D8D2C6', ink: '#141413', accent: '#B84222', radius: '2px', font: 'Georgia, serif' }
    },
    {
      id: 'obsidian-studio',
      name: 'Obsidian Studio',
      tag: 'Dark Editorial',
      desc: 'Deep charcoal paper with warm cream copy and copper accents for calm evening reading.',
      preview: { bg: '#100F0D', card: '#1A1815', border: '#2F2B25', ink: '#F3EFE6', accent: '#DC7850', radius: '2px', font: 'Georgia, serif' }
    },
    {
      id: 'minimal-swiss',
      name: 'Minimal Swiss',
      tag: 'Grid / 0px',
      desc: 'Stark gallery white, hairline black grids, strict zero-radius corners, and international red.',
      preview: { bg: '#FFFFFF', card: '#F4F4F4', border: '#0A0A0A', ink: '#0A0A0A', accent: '#D7261E', radius: '0px', font: 'sans-serif' }
    },
    {
      id: 'spatial-slate',
      name: 'Spatial Slate',
      tag: 'Deep UI',
      desc: 'Refined deep navy-slate canvas with layered elevation and crisp teal highlights.',
      preview: { bg: '#0B1020', card: '#141C33', border: '#2B3E5E', ink: '#EEF2FA', accent: '#14B8A6', radius: '8px', font: 'sans-serif' }
    },
    {
      id: 'glassmorphism',
      name: 'Glassmorphism',
      tag: 'Frosted',
      desc: 'Translucent frosted panels over deep graphite with subtle sky-blue accents.',
      preview: { bg: '#111827', card: 'rgba(255,255,255,0.12)', border: 'rgba(255,255,255,0.3)', ink: '#F8FAFC', accent: '#38BDF8', radius: '10px', font: 'sans-serif' }
    },
    {
      id: 'neumorphism',
      name: 'Neumorphism',
      tag: 'Soft Tactile',
      desc: 'Matte cool-gray surfaces sculpted with soft paired light and dark shadows.',
      preview: { bg: '#E3E7EE', card: '#E3E7EE', border: '#CFD6E2', ink: '#1B2432', accent: '#2B4C9B', radius: '12px', font: 'sans-serif' }
    },
    {
      id: 'claymorphism',
      name: 'Claymorphism',
      tag: 'Rounded Soft',
      desc: 'Friendly cushioned mint surfaces, generous radii, and deep forest-green contrast.',
      preview: { bg: '#E8F5EF', card: '#F6FCF9', border: '#8FD0B3', ink: '#0F2E23', accent: '#0B7A54', radius: '16px', font: 'sans-serif' }
    },
    {
      id: 'brutalism',
      name: 'Brutalism',
      tag: 'Raw Offset',
      desc: 'High-impact yellow ground, heavy solid black borders, and crisp hard-offset shadows.',
      preview: { bg: '#F6E94B', card: '#FFFFFF', border: '#000000', ink: '#000000', accent: '#000000', radius: '0px', font: 'monospace' }
    },
    {
      id: 'neobrutalism',
      name: 'Neo-Brutalism',
      tag: 'Sharp Pop',
      desc: 'Clean mint paper framed by 2px ink borders and solid teal geometric drop shadows.',
      preview: { bg: '#E6FAF5', card: '#FFFFFF', border: '#111827', ink: '#111827', accent: '#0F766E', radius: '6px', font: 'sans-serif' }
    },
    {
      id: 'skeuomorphism',
      name: 'Skeuomorphism',
      tag: 'Tactile Metal',
      desc: 'Brushed dark slate bevels, inset highlights, and warm amber instrument accents.',
      preview: { bg: '#1E222A', card: '#2B313B', border: '#545D6D', ink: '#F1F3F6', accent: '#D9822B', radius: '6px', font: 'Georgia, serif' }
    },
    {
      id: 'flat',
      name: 'Flat Design',
      tag: 'Crisp 2D',
      desc: 'Zero shadows, clear structural borders, crisp slate-blue surfaces, and cobalt CTAs.',
      preview: { bg: '#F3F6FA', card: '#FFFFFF', border: '#CBD5E1', ink: '#0F172A', accent: '#1D4ED8', radius: '4px', font: 'sans-serif' }
    },
    {
      id: 'material',
      name: 'Material Elevation',
      tag: 'Tonal Layers',
      desc: 'Structured tonal elevation cards, soft shadows, and classic indigo emphasis.',
      preview: { bg: '#FAFAFA', card: '#FFFFFF', border: '#E0E3EB', ink: '#202124', accent: '#3949AB', radius: '8px', font: 'sans-serif' }
    },
    {
      id: 'bento-dark',
      name: 'Bento Dark',
      tag: 'Modular',
      desc: 'Precision matte-black compartments with generous rounded geometry and crisp lime focus.',
      preview: { bg: '#0C0C0E', card: '#17171B', border: '#2E2E38', ink: '#F5F5F7', accent: '#A3E635', radius: '12px', font: 'sans-serif' }
    },
    {
      id: 'retro-amber',
      name: 'Retro Newsprint',
      tag: 'Vintage Mono',
      desc: 'Warm aged paper, espresso ink, monospace rhythm, and classic double-weight rules.',
      preview: { bg: '#F6EBD3', card: '#FDF8EC', border: '#9E7743', ink: '#2D1B0F', accent: '#A84A10', radius: '2px', font: 'monospace' }
    },
    {
      id: 'y2k-chrome',
      name: 'Y2K Chrome',
      tag: 'Silver Tech',
      desc: 'Cool brushed silver gradients, crisp chrome rules, and electric cobalt accents.',
      preview: { bg: '#E8ECF5', card: '#F7F9FD', border: '#8FA3CD', ink: '#0F172A', accent: '#1E40AF', radius: '5px', font: 'sans-serif' }
    },
    {
      id: 'cyber-terminal',
      name: 'Cyber Terminal',
      tag: 'Monospace HUD',
      desc: 'Subtle drafting grid over deep matte ink with crisp phosphor-mint highlights.',
      preview: { bg: '#070B09', card: '#0D1611', border: '#25503A', ink: '#E2F5EB', accent: '#34D399', radius: '0px', font: 'monospace' }
    }
  ];

  P.themes = {
    list: THEMES,
    getActive() {
      return document.documentElement.getAttribute('data-theme') || 'editorial-ink';
    },
    apply(themeId, announce = true) {
      const valid = THEMES.find(t => t.id === themeId) || THEMES[0];
      document.documentElement.setAttribute('data-theme', valid.id);
      try { localStorage.setItem(STORAGE_KEY, valid.id); } catch (_) {}
      const label = document.getElementById('activeThemeLabel');
      if (label) label.textContent = valid.name;
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', valid.preview.bg);
      P.themes.renderGrid();
      if (announce) P.toast(`Theme applied: ${valid.name}`);
    },
    reset() {
      P.themes.apply('editorial-ink', false);
      P.toast('Reset to default Editorial Ink theme.');
    },
    toggleQuickDark() {
      const cur = P.themes.getActive();
      const next = cur === 'editorial-ink' ? 'obsidian-studio' : 'editorial-ink';
      P.themes.apply(next, true);
    },
    toggleHighContrast() {
      const root = document.documentElement;
      const next = !root.classList.contains('high-contrast');
      root.classList.toggle('high-contrast', next);
      try { localStorage.setItem(HC_KEY, next ? '1' : '0'); } catch (_) {}
      const btn = document.getElementById('highContrastBtn');
      if (btn) btn.setAttribute('aria-pressed', String(next));
      P.toast(next ? 'High contrast mode enabled.' : 'High contrast mode disabled.');
    },
    renderGrid() {
      const grid = document.getElementById('themesGrid');
      if (!grid) return;
      const active = P.themes.getActive();
      grid.innerHTML = THEMES.map(t => {
        const isSel = t.id === active;
        const p = t.preview;
        const extraShadow = t.id === 'brutalism' ? 'box-shadow:3px 3px 0 #000;' :
                            t.id === 'neobrutalism' ? 'box-shadow:3px 3px 0 #0F766E;' :
                            t.id === 'neumorphism' ? 'box-shadow:4px 4px 8px #C4CBD6,-4px -4px 8px #FFF;' : '';
        return `
          <button type="button" class="panel theme-card" data-select-theme="${P.esc(t.id)}" aria-pressed="${isSel}">
            <div class="theme-preview" style="background:${p.bg}; border-color:${p.border}; border-radius:${p.radius}; color:${p.ink}; ${extraShadow}">
              <div class="theme-preview__bar">
                <div class="theme-preview__dots">
                  <span style="background:${p.ink}; opacity:0.45;"></span>
                  <span style="background:${p.accent};"></span>
                </div>
                <span class="theme-preview__pill" style="background:${p.accent}; border-radius:${p.radius};"></span>
              </div>
              <div style="background:${p.card}; border:1px solid ${p.border}; border-radius:${p.radius}; padding:0.4rem 0.5rem;">
                <div class="theme-preview__title" style="font-family:${p.font}; color:${p.ink};">${P.esc(t.name)}</div>
                <div class="theme-preview__sub" style="background:${p.ink}; margin-top:4px;"></div>
              </div>
            </div>
            <div>
              <h3 class="theme-card__name">
                <span>${P.esc(t.name)}</span>
                <span class="tag">${P.esc(t.tag)}</span>
              </h3>
              <p class="theme-card__desc">${P.esc(t.desc)}</p>
            </div>
            <div class="theme-card__foot">
              <span>${isSel ? 'Active Theme' : 'Apply Live'}</span>
              <span>${isSel ? 'Selected' : 'Preview →'}</span>
            </div>
          </button>
        `;
      }).join('');
    },
    init() {
      let saved = 'editorial-ink';
      try {
        saved = localStorage.getItem(STORAGE_KEY) || 'editorial-ink';
        if (localStorage.getItem(HC_KEY) === '1') {
          document.documentElement.classList.add('high-contrast');
          const hcBtn = document.getElementById('highContrastBtn');
          if (hcBtn) hcBtn.setAttribute('aria-pressed', 'true');
        }
      } catch (_) {}
      P.themes.apply(saved, false);

      document.getElementById('themesGrid')?.addEventListener('click', (e) => {
        const card = e.target.closest('[data-select-theme]');
        if (!card) return;
        P.themes.apply(card.dataset.selectTheme, true);
      });
      document.getElementById('resetThemeBtn')?.addEventListener('click', () => P.themes.reset());
      document.getElementById('quickModeBtn')?.addEventListener('click', () => P.themes.toggleQuickDark());
      document.getElementById('highContrastBtn')?.addEventListener('click', () => P.themes.toggleHighContrast());
    }
  };
})(window.Portfolio);
