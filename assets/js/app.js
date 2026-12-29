/* ==========================================================================
   Main Portfolio Orchestrator
   Binds JSON-driven Hero, About, Experience, Services, Skills, Footer,
   navigation, visibility-aware animation control, and all feature modules.
   ========================================================================== */
(function (P) {
  'use strict';

  function renderHeroName(fullName) {
    const el = document.getElementById('heroName');
    if (!el) return;
    const words = String(fullName || 'Prince Patel').trim().split(/\s+/);
    let idx = 0;
    el.setAttribute('aria-label', words.join(' '));
    el.innerHTML = words.map((word, wIdx) => {
      const chars = [...word].map(ch => {
        const span = `<span class="hero-name__char" style="--i:${idx};" aria-hidden="true">${P.esc(ch)}</span>`;
        idx++;
        return span;
      }).join('');
      const cls = wIdx === words.length - 1 ? 'hero-name__word hero-name__word--accent' : 'hero-name__word';
      return `<span class="${cls}">${chars}</span>`;
    }).join(' ');
  }

  function renderProfileSections(profile, socials) {
    renderHeroName(profile.name);

    const setText = (id, val) => { const el = document.getElementById(id); if (el && val != null) el.textContent = val; };
    setText('heroHeadline', profile.heroHeadline);
    setText('heroBusinessLine', profile.businessPositioning);
    setText('heroSubline', profile.heroSubline);
    setText('heroLocation', profile.location);
    setText('heroAvailability', profile.availability);

    const chipsEl = document.getElementById('heroChips');
    if (chipsEl && Array.isArray(profile.heroChips)) {
      chipsEl.innerHTML = profile.heroChips.map(c => `<li class="tag">${P.esc(c)}</li>`).join('');
    }

    // Resume triggers
    document.querySelectorAll('[data-open-resume]').forEach(btn => {
      btn.addEventListener('click', () => {
        P.pdfViewer?.open({
          title: `${profile.name} — Resume (PDF)`,
          pdfPath: profile.resumePath,
          thumbnailPath: profile.resumeThumbnail
        });
      });
    });

    // About prose
    const aboutTitle = document.getElementById('aboutTitle');
    if (aboutTitle && profile.about?.title) aboutTitle.textContent = profile.about.title;
    const aboutProse = document.getElementById('aboutProse');
    if (aboutProse && Array.isArray(profile.about?.paragraphs)) {
      aboutProse.innerHTML = profile.about.paragraphs.map(par => `<p>${P.esc(par)}</p>`).join('') +
        (profile.about.selfReportedNote ? `<p class="mono-label" style="font-size:0.7rem; line-height:1.5;">${P.esc(profile.about.selfReportedNote)}</p>` : '');
    }

    const factStrip = document.getElementById('aboutFacts');
    if (factStrip && Array.isArray(profile.about?.highlights)) {
      factStrip.innerHTML = profile.about.highlights.map(h => {
        const countAttr = Number.isFinite(Number(h.countTarget))
          ? ` data-count-target="${P.esc(h.countTarget)}" data-count-suffix="${P.esc(h.countSuffix || '')}"`
          : '';
        return `
          <div class="fact-cell has-spotlight">
            <div class="fact-cell__label">${P.esc(h.label)}</div>
            <div class="fact-cell__val"${countAttr}>${P.esc(h.value)}</div>
          </div>
        `;
      }).join('');
    }

    const whyList = document.getElementById('whyWorkList');
    if (whyList && Array.isArray(profile.about?.whyWorkWithMe)) {
      whyList.innerHTML = profile.about.whyWorkWithMe.map(w => `
        <div class="why-item">
          <h3>${P.esc(w.title)}</h3>
          <p>${P.esc(w.text)}</p>
        </div>
      `).join('');
    }

    // Experience timeline
    const expList = document.getElementById('experienceList');
    if (expList && Array.isArray(profile.experience)) {
      expList.innerHTML = profile.experience.map(item => `
        <li class="timeline__item">
          <div class="timeline__period">${P.esc(item.period)}</div>
          <div>
            <h3 class="timeline__role">${P.esc(item.role)}</h3>
            <p class="timeline__org">${P.esc(item.org)} · ${P.esc(item.location)}</p>
            <p class="timeline__summary">${P.esc(item.summary)}</p>
            ${Array.isArray(item.bullets) ? `<ul class="timeline__bullets">${item.bullets.map(b => `<li>${P.esc(b)}</li>`).join('')}</ul>` : ''}
          </div>
        </li>
      `).join('');
    }

    // Services grid
    const servicesGrid = document.getElementById('servicesGrid');
    if (servicesGrid && Array.isArray(profile.services)) {
      const waNum = socials?.whatsappNumber || '917268842331';
      servicesGrid.innerHTML = profile.services.map(s => {
        const waHref = `https://wa.me/${waNum}?text=${encodeURIComponent(s.whatsappMessage || `Hi Prince! Enquiry about ${s.title}.`)}`;
        return `
          <article class="service-card">
            <div>
              <span class="service-card__num">${P.esc(s.index)} / SERVICE</span>
              <h3 class="service-card__title">${P.esc(s.title)}</h3>
              <p class="service-card__desc">${P.esc(s.description)}</p>
              <p class="service-card__use">${P.esc(s.useCase)}</p>
              <div class="service-card__tags">${(s.tech || []).map(t => `<span class="tag">${P.esc(t)}</span>`).join('')}</div>
            </div>
            <div class="service-card__actions">
              <button type="button" class="btn btn--primary btn--sm" data-prefill-service="${P.esc(s.title)}">Enquire</button>
              <a href="${P.safeUrl(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn--sm">WhatsApp ↗</a>
            </div>
          </article>
        `;
      }).join('');
    }

    // Skills grid (no invented percentages!)
    const skillsGrid = document.getElementById('skillsGrid');
    if (skillsGrid && Array.isArray(profile.skills)) {
      skillsGrid.innerHTML = profile.skills.map(g => `
        <div class="panel skill-group">
          <h3 class="skill-group__title">${P.esc(g.category)}</h3>
          <ul class="skill-list">${(g.items || []).map(it => `<li class="skill-pill">${P.esc(it)}</li>`).join('')}</ul>
          ${g.note ? `<p class="skill-group__note">${P.esc(g.note)}</p>` : ''}
        </div>
      `).join('');
    }

    // Footer dynamic links
    const footerContact = document.getElementById('footerContact');
    if (footerContact && socials) {
      footerContact.innerHTML = `
        <a href="mailto:${P.esc(socials.email)}">${P.esc(socials.email)}</a> ·
        <a href="${P.safeUrl(socials.whatsappUrl)}" target="_blank" rel="noopener noreferrer">${P.esc(socials.phoneDisplay)}</a>
      `;
    }
    const footerSocials = document.getElementById('footerSocials');
    if (footerSocials && socials) {
      footerSocials.innerHTML = `
        <li><a href="${P.safeUrl(socials.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub (@${P.esc(socials.githubUsername)}) ↗</a></li>
        <li><a href="${P.safeUrl(socials.linkedinUrl)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></li>
        <li><a href="${P.safeUrl(socials.instagramUrl)}" target="_blank" rel="noopener noreferrer">Instagram ↗</a></li>
        <li><a href="${P.safeUrl(socials.whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp Direct ↗</a></li>
        <li><a href="mailto:${P.esc(socials.email)}">Send Email</a></li>
      `;
    }

    // KeyDrift Play links
    if (profile.keydrift?.playUrl) {
      document.querySelectorAll('[data-kd-play-link]').forEach(a => { a.href = P.safeUrl(profile.keydrift.playUrl); });
    }
  }

  function initNavigation() {
    const toggle = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileDrawer');
    toggle?.addEventListener('click', () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    });
    drawer?.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        drawer.hidden = true;
        toggle?.setAttribute('aria-expanded', 'false');
        if (toggle) toggle.textContent = 'Menu';
      });
    });

    // Generic modal close button
    document.getElementById('genericModalClose')?.addEventListener('click', () => {
      P.closeModal(document.getElementById('genericModal'));
    });

    // Active nav highlight & reveal on scroll via IntersectionObserver (zero scroll listeners!)
    const navLinks = [...document.querySelectorAll('.nav-desktop a')];
    if ('IntersectionObserver' in window) {
      const revObs = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            revObs.unobserve(en.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
      document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

      const secObs = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            const id = en.target.id;
            navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
          }
        });
      }, { rootMargin: '-35% 0px -55% 0px' });
      document.querySelectorAll('main section[id]').forEach(s => secObs.observe(s));

      // Pause character illustration CSS animations when offscreen
      const charFrame = document.getElementById('characterFrame');
      if (charFrame) {
        const charObs = new IntersectionObserver((entries) => {
          charFrame.classList.toggle('is-paused', !entries[0].isIntersecting);
        });
        charObs.observe(charFrame);
      }
    } else {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
    }

    // Pause CSS motion when tab hidden
    document.addEventListener('visibilitychange', () => {
      const charFrame = document.getElementById('characterFrame');
      if (charFrame) charFrame.classList.toggle('is-paused', document.hidden);
    });
  }

  async function boot() {
    P.themes.init();
    P.pdfViewer.init();
    initNavigation();
    P.enhancements?.init();

    try {
      const data = await P.loadAllContent();
      renderProfileSections(data.profile, data.socials);
      P.voicePlayer.init(data.profile.voiceIntro);
      P.projects.init(data.projects);
      P.keydriftBoard.init(data.profile.keydrift);
      P.posters.init(data.posters, data.socials);
      P.blogAi.init(data.blog, data.profile);
      P.certificates.init(data.certificates);
      P.contact.init(data.socials, data.profile.services);
      P.enhancements?.refreshCounters();
    } catch (err) {
      console.error('Portfolio content load error:', err);
      const note = document.getElementById('localServerNote');
      if (note) {
        note.hidden = false;
        note.textContent = 'Could not load content/*.json. If viewing locally via file://, start a local server (e.g. `python -m http.server 8000`) or open on GitHub Pages.';
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.Portfolio);
