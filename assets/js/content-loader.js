/* ==========================================================================
   Shared Utilities, Safe Escaping, Toast, Modal Focus Manager & JSON Loader
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  P.esc = function (str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, ch => ESC_MAP[ch]);
  };

  P.safeUrl = function (url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (/^(https?:\/\/|mailto:|tel:|#|\.\/|[a-zA-Z0-9_\-./]+\.(?:html|pdf|webp|png|jpe?g|svg|mp3|vtt))$/i.test(trimmed)) {
      return trimmed;
    }
    // Allow relative paths with safe chars or https URLs with query strings
    if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed) || /^assets\//i.test(trimmed)) {
      return trimmed;
    }
    return '';
  };

  P.toast = function (message, duration = 3400) {
    const region = document.getElementById('toastRegion');
    if (!region) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.textContent = message;
    region.appendChild(el);
    window.setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      window.setTimeout(() => el.remove(), 260);
    }, duration);
  };

  let lastFocused = null;
  const openStack = [];

  P.openModal = function (modalEl) {
    if (!modalEl) return;
    if (!openStack.includes(modalEl)) {
      if (openStack.length === 0) lastFocused = document.activeElement;
      openStack.push(modalEl);
    }
    modalEl.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusable = modalEl.querySelector('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (focusable) window.setTimeout(() => focusable.focus(), 20);
  };

  P.closeModal = function (modalEl) {
    if (!modalEl) return;
    modalEl.hidden = true;
    const idx = openStack.indexOf(modalEl);
    if (idx !== -1) openStack.splice(idx, 1);
    if (openStack.length === 0) {
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
      lastFocused = null;
    }
  };

  P.closeTopModal = function () {
    if (openStack.length === 0) return false;
    const top = openStack[openStack.length - 1];
    if (top.id === 'pdfViewerModal' && P.pdfViewer) P.pdfViewer.close();
    else P.closeModal(top);
    return true;
  };

  // Global Escape & backdrop click & simple Tab focus trap
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openStack.length > 0) {
      e.preventDefault();
      P.closeTopModal();
    } else if (e.key === 'Tab' && openStack.length > 0) {
      const top = openStack[openStack.length - 1];
      const items = [...top.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(el => el.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });

  document.addEventListener('click', (e) => {
    const backdrop = e.target.closest('.modal-backdrop');
    if (backdrop && e.target === backdrop) {
      if (backdrop.id === 'pdfViewerModal' && P.pdfViewer) P.pdfViewer.close();
      else P.closeModal(backdrop);
    }
  });

  async function loadJson(path) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Failed to load ${path} (${res.status})`);
    return res.json();
  }

  P.loadAllContent = async function () {
    if (location.protocol === 'file:') {
      const note = document.getElementById('localServerNote');
      if (note) note.hidden = false;
    }
    const [profile, socials, projects, certificates, posters, blog] = await Promise.all([
      loadJson('content/profile.json'),
      loadJson('content/socials.json'),
      loadJson('content/projects.json'),
      loadJson('content/certificates.json'),
      loadJson('content/posters.json'),
      loadJson('content/blog.json')
    ]);
    P.data = { profile, socials, projects, certificates, posters, blog };
    return P.data;
  };
})(window.Portfolio);
