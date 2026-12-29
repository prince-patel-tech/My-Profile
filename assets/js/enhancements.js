/* ==========================================================================
   Prince Patel Portfolio — Interactive Enhancements Engine
   - Theme-matched custom cursor (fine pointers only, zero touch interference)
   - Hairline reading progress bar (rAF-throttled)
   - Cursor-following radial spotlights & subtle magnetic CTAs
   - Click ripple micro-feedback
   - Subtle hero workstation tilt
   - Animated metric counters (only real JSON numbers!)
   - Interactive "My Story" 4-chapter selector
   - Interactive "My Skills & What I Can Do" category filter & contextual note
   - Collaboration CTA wiring & Contact quick-topic chips + Copy Email
   - Footer signature SVG draw-on-view
   Respects prefers-reduced-motion and pauses loops when tab hidden.
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = () =>
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ── 1. Scroll Progress Bar ── */
  function initScrollProgress() {
    const bar = document.getElementById('scrollProgressBar');
    if (!bar || prefersReduced()) return;
    let ticking = false;
    function update() {
      ticking = false;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / max));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ── 2. Custom Theme-Matched Cursor (Desktop Fine Pointer Only) ── */
  function initCustomCursor() {
    if (!isFinePointer() || prefersReduced()) return;
    const dot = document.createElement('div');
    dot.className = 'custom-cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    const ring = document.createElement('div');
    ring.className = 'custom-cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    document.documentElement.classList.add('has-custom-cursor');

    let tx = -100, ty = -100;
    let rx = -100, ry = -100;
    let rafId = null;
    let active = false;

    function tick() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      if (Math.abs(tx - rx) > 0.15 || Math.abs(ty - ry) > 0.15) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }
    function schedule() {
      if (!rafId && !document.hidden) rafId = requestAnimationFrame(tick);
    }

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!active) {
        active = true;
        rx = tx; ry = ty;
        dot.classList.add('is-active');
        ring.classList.add('is-active');
      }
      schedule();
    }, { passive: true });

    document.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const t = e.target;
      if (!(t instanceof Element)) return;
      const mediaCard = t.closest('.project-card__media, .poster-card__media, .cert-card__thumb');
      const interactive = t.closest('a, button, summary, input[type="range"], [role="button"], .theme-card, .story-chapter, .skill-chip, .topic-chip');
      if (mediaCard) {
        ring.classList.add('is-media');
        ring.classList.remove('is-hover');
        dot.classList.add('is-media');
        ring.textContent = 'VIEW';
      } else if (interactive) {
        ring.classList.add('is-hover');
        ring.classList.remove('is-media');
        dot.classList.remove('is-media');
        ring.textContent = '';
      } else {
        ring.classList.remove('is-hover', 'is-media');
        dot.classList.remove('is-media');
        ring.textContent = '';
      }
    }, { passive: true });

    document.addEventListener('pointerdown', () => ring.classList.add('is-down'), { passive: true });
    document.addEventListener('pointerup', () => ring.classList.remove('is-down'), { passive: true });
    document.addEventListener('mouseleave', () => {
      active = false;
      dot.classList.remove('is-active');
      ring.classList.remove('is-active');
    });
  }

  /* ── 3. Cursor-Following Card Spotlight & Subtle Magnetic CTAs ── */
  function initSpotlightsAndMagnetics() {
    if (!isFinePointer() || prefersReduced()) return;

    const SPOT_SEL = '.project-card, .service-card, .skill-cat-card, .story-chapter, .collab-cta, .why-item, .fact-cell';
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const card = e.target instanceof Element ? e.target.closest(SPOT_SEL) : null;
      if (!card) return;
      if (!card.classList.contains('has-spotlight')) card.classList.add('has-spotlight');
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
    }, { passive: true });

    // Restrained ±4px magnetic feedback on primary/accent buttons
    const MAG_SEL = '.btn--primary, .btn--accent';
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const btn = e.target instanceof Element ? e.target.closest(MAG_SEL) : null;
      if (!btn || btn.disabled) return;
      const r = btn.getBoundingClientRect();
      const dx = Math.max(-4, Math.min(4, ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 4));
      const dy = Math.max(-3, Math.min(3, ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 3));
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }, { passive: true });
    document.addEventListener('pointerout', (e) => {
      const btn = e.target instanceof Element ? e.target.closest(MAG_SEL) : null;
      if (btn && (!e.relatedTarget || !btn.contains(e.relatedTarget))) {
        btn.style.transform = '';
      }
    }, { passive: true });

    // Subtle ±2.2° tilt on hero illustrated workstation
    const frame = document.getElementById('characterFrame');
    if (frame) {
      frame.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = frame.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        frame.style.transform = `perspective(900px) rotateY(${(px * 4.2).toFixed(2)}deg) rotateX(${(-py * 3.4).toFixed(2)}deg)`;
      }, { passive: true });
      frame.addEventListener('pointerleave', () => {
        frame.style.transform = '';
      });
    }
  }

  /* ── 4. Button Click Ripple Feedback ── */
  function initButtonRipples() {
    if (prefersReduced()) return;
    document.addEventListener('click', (e) => {
      const btn = e.target instanceof Element ? e.target.closest('.btn') : null;
      if (!btn || btn.disabled) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const rip = document.createElement('span');
      rip.className = 'btn-ripple';
      rip.style.width = rip.style.height = `${size}px`;
      rip.style.left = `${e.clientX - r.left - size / 2}px`;
      rip.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(rip);
      window.setTimeout(() => rip.remove(), 580);
    });
  }

  /* ── 5. Animated Numeric Counters (strictly animates existing real figures) ── */
  function initCounters() {
    const els = document.querySelectorAll('[data-count-target]');
    if (!els.length) return;
    function runCount(el) {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';
      const target = Number(el.dataset.countTarget);
      const prefix = el.dataset.countPrefix || '';
      const suffix = el.dataset.countSuffix || '';
      if (!Number.isFinite(target) || prefersReduced()) {
        el.textContent = `${prefix}${target}${suffix}`;
        return;
      }
      const dur = 850;
      const t0 = performance.now();
      function step(now) {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = Math.round(target * eased);
        el.textContent = `${prefix}${cur}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            runCount(en.target);
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.3 });
      els.forEach((el) => obs.observe(el));
    } else {
      els.forEach(runCount);
    }
  }

  /* ── 6. Staggered Reveal & Signature SVG Draw ── */
  function observeReveals(root = document) {
    const items = root.querySelectorAll('.reveal-item:not(.is-visible)');
    if (!items.length) return;
    if ('IntersectionObserver' in window && !prefersReduced()) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
      items.forEach((el) => obs.observe(el));
    } else {
      items.forEach((el) => el.classList.add('is-visible'));
    }
  }

  function initFooterSignature() {
    const footer = document.querySelector('.site-footer');
    if (!footer) return;
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          footer.classList.add('is-sig-visible');
          obs.disconnect();
        }
      }, { threshold: 0.15 });
      obs.observe(footer);
    } else {
      footer.classList.add('is-sig-visible');
    }
  }

  /* ── 7. Interactive "MY STORY" Chapters ── */
  const STORY_CHAPTERS = [
    {
      num: '01',
      title: 'Biology & Early Curiosity',
      sub: 'Where careful observation and analytical thinking began.',
      detail: 'My academic path first began in Biology. Studying living systems taught me patience, curiosity, and how complex parts work together — habits that quietly carried over into how I later started looking at machines and software.'
    },
    {
      num: '02',
      title: 'Discovering Computers',
      sub: 'Curiosity shifted toward how technology works under the hood.',
      detail: 'Over time, my curiosity about computers, software, and everyday technical devices kept growing. I wanted to do more than just use tools — I wanted to understand how they work, why issues happen, and how to fix them practically.'
    },
    {
      num: '03',
      title: 'Hands-On Problem Solving',
      sub: 'Learning by doing, experimenting, and fixing real issues.',
      detail: 'Instead of sticking strictly to textbook theory, I leaned into self-learning and hands-on troubleshooting — setting up systems, optimizing computers, resolving practical hardware issues, and experimenting with websites and digital utilities.'
    },
    {
      num: '04',
      title: 'Building Digital Solutions Today',
      sub: 'Pursuing BCA and turning curiosity into useful tools.',
      detail: 'Today I am continuing my journey in computer applications and technology — exploring web development, programming, AI-assisted workflows, spreadsheets, and practical digital solutions that help people solve real problems cleanly.'
    }
  ];

  function initStory() {
    const listEl = document.getElementById('storyChapters');
    const detailEl = document.getElementById('storyChapterDetail');
    if (!listEl || !detailEl) return;
    let activeIdx = 0;

    function render() {
      listEl.innerHTML = STORY_CHAPTERS.map((ch, i) => `
        <button type="button" class="story-chapter has-spotlight" data-story-idx="${i}" aria-pressed="${i === activeIdx}">
          <span class="story-chapter__num">${P.esc(ch.num)}</span>
          <span>
            <span class="story-chapter__title" style="display:block;">${P.esc(ch.title)}</span>
            <span class="story-chapter__sub" style="display:block;">${P.esc(ch.sub)}</span>
          </span>
        </button>
      `).join('');
      const cur = STORY_CHAPTERS[activeIdx];
      detailEl.innerHTML = `<strong>Chapter ${P.esc(cur.num)} · ${P.esc(cur.title)}</strong>${P.esc(cur.detail)}`;
    }

    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-story-idx]');
      if (!btn) return;
      activeIdx = Number(btn.dataset.storyIdx) || 0;
      render();
    });
    render();
  }

  /* ── 8. Interactive "MY SKILLS & WHAT I CAN DO" ── */
  const ICONS = {
    hardware: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    handson: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    digital: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    strengths: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>'
  };

  const PRACTICAL_SKILLS = [
    {
      id: 'hardware',
      code: 'A / COMPUTER & HARDWARE',
      title: 'Computer & Hardware',
      icon: 'hardware',
      focus: 'Hands-On Practice',
      dots: 4,
      note: 'Practical day-to-day desktop/laptop setup, diagnostics, and keeping systems running smoothly.',
      items: [
        { name: 'Computer Troubleshooting', info: 'Diagnosing slowdowns, startup glitches, software conflicts, and everyday Windows issues step by step.' },
        { name: 'PC Setup and Configuration', info: 'Setting up fresh desktops/laptops, drivers, essential applications, and user preferences cleanly.' },
        { name: 'Hardware Troubleshooting', info: 'Checking cables, peripherals, memory, storage, and basic fault symptoms before replacing parts.' },
        { name: 'Basic Computer Hardware Repair', info: 'Hands-on component care, cleaning, basic part swaps, and careful practical maintenance.' },
        { name: 'System Installation and Software Setup', info: 'Installing operating systems, office suites, browsers, development tools, and updates reliably.' },
        { name: 'Computer Optimization', info: 'Startup cleanup, storage hygiene, and practical tweaks that improve everyday responsiveness.' }
      ]
    },
    {
      id: 'handson',
      code: 'B / TECHNICAL & HANDS-ON',
      title: 'Technical & Hands-On Skills',
      icon: 'handson',
      focus: 'Practical Mindset',
      dots: 3,
      note: 'Calm root-cause thinking applied beyond screens — from home appliances to everyday mechanical checks.',
      items: [
        { name: 'Electric Fan Troubleshooting and Repair', info: 'Inspecting common electric fan faults, connections, and basic repair checks carefully.' },
        { name: 'Basic Vehicle Troubleshooting and Repair', info: 'Observing symptoms and handling basic practical vehicle maintenance and fault checks.' },
        { name: 'Practical Problem Solving', info: 'Breaking unfamiliar problems into small, testable checks to find workable fixes.' },
        { name: 'Identifying and Fixing Technical Issues', info: 'Patience and logical observation to isolate root causes instead of guessing.' }
      ]
    },
    {
      id: 'digital',
      code: 'C / DIGITAL & COMPUTER',
      title: 'Digital & Computer Skills',
      icon: 'digital',
      focus: 'Active Building & Learning',
      dots: 4,
      note: 'Applied directly across live GitHub projects, spreadsheets, documentation, and AI-assisted workflows.',
      items: [
        { name: 'HTML', info: 'Semantic, accessible page structures powering my portfolio, calculators, and static web apps.' },
        { name: 'CSS', info: 'Responsive layouts, CSS custom property design tokens, subtle animations, and mobile-first UI.' },
        { name: 'JavaScript and Programming Learning', info: 'Building interactive tools, browser apps, and practicing core programming logic alongside C & Python.' },
        { name: 'Website Development', info: 'Creating clean, fast static sites and multi-section web experiences deployable on GitHub Pages or Vercel.' },
        { name: 'Excel and Spreadsheet Management', info: 'Organizing tables, formulas, summaries, and practical MIS tracking sheets.' },
        { name: 'Data Entry', info: 'Accurate, well-structured data handling grounded in daily order and record workflows.' },
        { name: 'Typing and Documentation', info: 'Fast, accurate typing (creator of KeyDrift) and clear written notes/READMEs.' },
        { name: 'AI-Assisted Development', info: 'Using modern AI tools responsibly to accelerate learning, debugging, prototyping, and productivity.' },
        { name: 'Computer Applications', info: 'Comfortable across Windows, browsers, MS Office, VS Code, GitHub, and Zoho CRM.' }
      ]
    },
    {
      id: 'strengths',
      code: 'D / PERSONAL STRENGTHS',
      title: 'Personal Strengths',
      icon: 'strengths',
      focus: 'Core Work Style',
      dots: 5,
      note: 'How I approach new projects, unfamiliar tools, and real-world challenges.',
      items: [
        { name: 'Fast Learning', info: 'Quickly picking up new software, concepts, and workflows through active experimentation.' },
        { name: 'Independent Learning', info: 'Self-driven research, documentation reading, and practicing until things work reliably.' },
        { name: 'Logical Thinking', info: 'Structuring problems clearly before jumping into fixes or code.' },
        { name: 'Attention to Detail', info: 'Caring about spacing, clean alignment, accurate data, and edge cases.' },
        { name: 'Creativity', info: 'Turning straightforward ideas into memorable interfaces, tools, and visual presentations.' },
        { name: 'Adaptability', info: 'Transitioned smoothly from Biology into computer applications, web tools, and hands-on support.' },
        { name: 'Problem Solving', info: 'Enjoying the full loop of understanding how something works, spotting what broke, and fixing it.' }
      ]
    }
  ];

  function initPracticalSkills() {
    const filterEl = document.getElementById('practicalSkillsFilter');
    const gridEl = document.getElementById('practicalSkillsGrid');
    const inspectorEl = document.getElementById('skillInspector');
    if (!filterEl || !gridEl || !inspectorEl) return;

    let activeCat = 'all';
    let selectedSkill = PRACTICAL_SKILLS[2].items[3]; // Website Development
    let selectedGroupTitle = PRACTICAL_SKILLS[2].title;
    let selectedGroupFocus = PRACTICAL_SKILLS[2].focus;
    let selectedGroupDots = PRACTICAL_SKILLS[2].dots;

    function renderFilters() {
      const tabs = [{ id: 'all', label: 'All Capabilities (4)' }].concat(
        PRACTICAL_SKILLS.map((g) => ({ id: g.id, label: g.title }))
      );
      filterEl.innerHTML = tabs.map((t) =>
        `<button type="button" class="filter-btn" data-skill-cat="${P.esc(t.id)}" aria-pressed="${t.id === activeCat}">${P.esc(t.label)}</button>`
      ).join('');
    }

    function renderInspector() {
      const dots = Array.from({ length: 5 }, (_, idx) =>
        `<i class="${idx < selectedGroupDots ? 'is-on' : ''}"></i>`
      ).join('');
      inspectorEl.innerHTML = `
        <div style="min-width:0;">
          <strong>${P.esc(selectedSkill.name)}</strong>
          <span class="mono-label" style="margin-left:0.5rem;">${P.esc(selectedGroupTitle)}</span>
          <p style="margin:0.28rem 0 0; font-size:0.86rem;">${P.esc(selectedSkill.info)}</p>
        </div>
        <span class="skill-meter-row" title="Qualitative practice focus (not a certified score)">
          <span>${P.esc(selectedGroupFocus)}</span>
          <span class="skill-meter-dots" aria-hidden="true">${dots}</span>
        </span>
      `;
    }

    function renderGrid() {
      const list = activeCat === 'all' ? PRACTICAL_SKILLS : PRACTICAL_SKILLS.filter((g) => g.id === activeCat);
      gridEl.innerHTML = list.map((g, gi) => `
        <article class="panel skill-cat-card has-spotlight reveal-item" style="--stagger:${gi * 70}ms;">
          <div class="skill-cat-card__head">
            <span class="skill-cat-card__icon">${ICONS[g.icon] || ''}</span>
            <div>
              <span class="skill-cat-card__code">${P.esc(g.code)}</span>
              <h3 class="skill-cat-card__title">${P.esc(g.title)}</h3>
            </div>
          </div>
          <ul class="skill-chip-list">
            ${g.items.map((it) => `
              <li>
                <button type="button" class="skill-chip" data-skill-group="${P.esc(g.id)}" data-skill-name="${P.esc(it.name)}" aria-pressed="${it.name === selectedSkill.name}">${P.esc(it.name)}</button>
              </li>
            `).join('')}
          </ul>
          <p class="skill-cat-card__note">${P.esc(g.note)}</p>
        </article>
      `).join('');
      observeReveals(gridEl);
    }

    filterEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-skill-cat]');
      if (!btn) return;
      activeCat = btn.dataset.skillCat;
      renderFilters();
      renderGrid();
    });

    gridEl.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-skill-name]');
      if (!chip) return;
      const g = PRACTICAL_SKILLS.find((x) => x.id === chip.dataset.skillGroup);
      const it = g && g.items.find((x) => x.name === chip.dataset.skillName);
      if (!g || !it) return;
      selectedSkill = it;
      selectedGroupTitle = g.title;
      selectedGroupFocus = g.focus;
      selectedGroupDots = g.dots;
      gridEl.querySelectorAll('.skill-chip').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.skillName === it.name))
      );
      renderInspector();
    });

    renderFilters();
    renderGrid();
    renderInspector();
  }

  /* ── 9. Collaboration CTAs & Contact Quick-Topic Chips + Copy Email ── */
  function jumpToContact(serviceHint, placeholderHint) {
    const sel = document.getElementById('briefService');
    const desc = document.getElementById('briefDesc');
    const name = document.getElementById('briefName');
    if (sel && serviceHint) {
      const opt = [...sel.options].find((o) =>
        o.value.toLowerCase().includes(serviceHint.toLowerCase()) ||
        o.text.toLowerCase().includes(serviceHint.toLowerCase())
      );
      if (opt) sel.value = opt.value;
    }
    if (desc && placeholderHint && !desc.value.trim()) {
      desc.placeholder = placeholderHint;
    }
    document.getElementById('contact')?.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth' });
    if (name) window.setTimeout(() => name.focus({ preventScroll: true }), 550);
  }

  function initCollabAndContactEnhancements() {
    document.getElementById('ctaStartProject')?.addEventListener('click', () => {
      jumpToContact('Custom Digital', 'Tell me about your project idea, goals, and timeline…');
      P.toast('Share your project idea in the brief form below.');
    });
    document.getElementById('ctaRequestPortfolio')?.addEventListener('click', () => {
      jumpToContact('Business Website', 'Tell me about your role, preferred style (from 16 themes), and sections needed for your portfolio…');
      P.toast('Pre-selected website/portfolio development in the enquiry form.');
    });
    document.getElementById('ctaContactMe')?.addEventListener('click', () => {
      jumpToContact('', '');
    });

    // Quick-topic chips in Contact brief form
    const topicBar = document.getElementById('contactTopicChips');
    if (topicBar) {
      topicBar.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-topic-service]');
        if (!chip) return;
        topicBar.querySelectorAll('.topic-chip').forEach((b) => b.setAttribute('aria-pressed', String(b === chip)));
        jumpToContact(chip.dataset.topicService || '', chip.dataset.topicPlaceholder || '');
      });
    }

    // One-click Copy Email
    const copyBtn = document.getElementById('copyEmailBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const em = copyBtn.dataset.email || 'princeroyal4796@gmail.com';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(em)
            .then(() => { P.toast(`Copied email: ${em}`); copyBtn.textContent = 'Copied ✓'; window.setTimeout(() => { copyBtn.textContent = 'Copy Email'; }, 1800); })
            .catch(() => P.toast(`Email: ${em}`));
        } else {
          P.toast(`Email: ${em}`);
        }
      });
    }
  }

  P.enhancements = {
    init() {
      initScrollProgress();
      initCustomCursor();
      initSpotlightsAndMagnetics();
      initButtonRipples();
      initStory();
      initPracticalSkills();
      initCollabAndContactEnhancements();
      initFooterSignature();
      observeReveals(document);

      document.addEventListener('visibilitychange', () => {
        document.body.classList.toggle('is-tab-hidden', document.hidden);
      });
    },
    refreshCounters() {
      initCounters();
      observeReveals(document);
    }
  };
})(window.Portfolio);
