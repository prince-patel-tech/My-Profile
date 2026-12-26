/* ==========================================================================
   Lazy Interactive PDF Viewer Modal
   Supports PDF.js canvas rendering (zoom, page navigation, mobile-friendly),
   fullscreen reading, print, direct download, and graceful iframe/image fallback.
   No full PDF is downloaded until the user clicks Preview!
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  const PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  let pdfjsPromise = null;
  let pdfDoc = null;
  let currentPage = 1;
  let totalPages = 1;
  let scale = 1.2;
  let currentUrl = '';
  let currentFallbackThumb = '';

  function ensurePdfJs() {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      return Promise.resolve(window.pdfjsLib);
    }
    if (pdfjsPromise) return pdfjsPromise;
    pdfjsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = PDFJS_URL;
      s.async = true;
      s.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('PDF.js unavailable'));
        }
      };
      s.onerror = () => reject(new Error('Failed to load PDF.js CDN'));
      document.head.appendChild(s);
    });
    return pdfjsPromise;
  }

  async function renderPage() {
    const stage = document.getElementById('pdfStage');
    const info = document.getElementById('pdfPageInfo');
    const prevBtn = document.getElementById('pdfPrevBtn');
    const nextBtn = document.getElementById('pdfNextBtn');
    if (!stage || !pdfDoc) return;

    const page = await pdfDoc.getPage(currentPage);
    const viewport = page.getViewport({ scale });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);
    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    await page.render({ canvasContext: ctx, viewport }).promise;

    stage.innerHTML = '';
    stage.appendChild(canvas);
    if (info) info.textContent = `Page ${currentPage} / ${totalPages}`;
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
  }

  function renderFallback() {
    const stage = document.getElementById('pdfStage');
    const info = document.getElementById('pdfPageInfo');
    if (!stage) return;
    if (info) info.textContent = 'Preview Mode';
    stage.innerHTML = '';
    if (currentFallbackThumb && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      const img = document.createElement('img');
      img.src = P.safeUrl(currentFallbackThumb);
      img.alt = 'Document preview';
      stage.appendChild(img);
      const note = document.createElement('p');
      note.style.cssText = 'color:#E5E5E0; font-size:0.82rem; text-align:center; margin:0.5rem 0 0;';
      note.textContent = 'Showing crisp mobile preview. Tap “Download PDF” or “New Tab” for full multi-page PDF viewing.';
      stage.appendChild(note);
    } else {
      const iframe = document.createElement('iframe');
      iframe.src = P.safeUrl(currentUrl);
      iframe.title = 'PDF Document Preview';
      stage.appendChild(iframe);
      if (currentFallbackThumb) {
        const hint = document.createElement('p');
        hint.style.cssText = 'color:#D6D3C9; font-size:0.75rem; margin:0; font-family:monospace;';
        hint.textContent = 'Using native browser PDF viewer. Use Download PDF or New Tab if your browser restricts inline PDFs.';
        stage.appendChild(hint);
      }
    }
  }

  P.pdfViewer = {
    async open({ title, pdfPath, thumbnailPath }) {
      const modal = document.getElementById('pdfViewerModal');
      const titleEl = document.getElementById('pdfModalTitle');
      const dlLink = document.getElementById('pdfDownloadBtn');
      const openLink = document.getElementById('pdfOpenTabBtn');
      const stage = document.getElementById('pdfStage');
      const zoomLbl = document.getElementById('pdfZoomLabel');

      currentUrl = P.safeUrl(pdfPath);
      currentFallbackThumb = P.safeUrl(thumbnailPath || '');
      currentPage = 1;
      totalPages = 1;
      scale = window.innerWidth < 640 ? 0.65 : 1.15;
      pdfDoc = null;

      if (!currentUrl || !modal) return;
      if (titleEl) titleEl.textContent = title || 'Document Preview';
      if (dlLink) {
        dlLink.href = currentUrl;
        dlLink.download = currentUrl.split('/').pop() || 'document.pdf';
      }
      if (openLink) openLink.href = currentUrl;
      if (zoomLbl) zoomLbl.textContent = `${Math.round(scale * 100)}%`;
      if (stage) stage.innerHTML = '<p style="color:#E5E5E0; font-family:monospace; font-size:0.85rem; margin-top:2rem;">Loading document…</p>';

      modal.classList.remove('is-fullscreen');
      P.openModal(modal);

      try {
        const timeoutPromise = new Promise((_, rej) => window.setTimeout(() => rej(new Error('PDF.js timeout')), 3500));
        const lib = await Promise.race([ensurePdfJs(), timeoutPromise]);
        const loadingTask = lib.getDocument(currentUrl);
        pdfDoc = await Promise.race([loadingTask.promise, new Promise((_, rej) => window.setTimeout(() => rej(new Error('PDF parse timeout')), 4000))]);
        totalPages = pdfDoc.numPages || 1;
        await renderPage();
      } catch (_) {
        renderFallback();
      }
    },
    close() {
      const modal = document.getElementById('pdfViewerModal');
      modal?.classList.remove('is-fullscreen');
      pdfDoc = null;
      const stage = document.getElementById('pdfStage');
      if (stage) stage.innerHTML = '';
      P.closeModal(modal);
    },
    init() {
      document.getElementById('pdfCloseBtn')?.addEventListener('click', () => P.pdfViewer.close());
      document.getElementById('pdfPrevBtn')?.addEventListener('click', async () => {
        if (pdfDoc && currentPage > 1) { currentPage--; await renderPage(); }
      });
      document.getElementById('pdfNextBtn')?.addEventListener('click', async () => {
        if (pdfDoc && currentPage < totalPages) { currentPage++; await renderPage(); }
      });
      document.getElementById('pdfZoomInBtn')?.addEventListener('click', async () => {
        scale = Math.min(2.6, +(scale + 0.2).toFixed(2));
        const z = document.getElementById('pdfZoomLabel');
        if (z) z.textContent = `${Math.round(scale * 100)}%`;
        if (pdfDoc) await renderPage();
      });
      document.getElementById('pdfZoomOutBtn')?.addEventListener('click', async () => {
        scale = Math.max(0.45, +(scale - 0.2).toFixed(2));
        const z = document.getElementById('pdfZoomLabel');
        if (z) z.textContent = `${Math.round(scale * 100)}%`;
        if (pdfDoc) await renderPage();
      });
      document.getElementById('pdfFullBtn')?.addEventListener('click', () => {
        document.getElementById('pdfViewerModal')?.classList.toggle('is-fullscreen');
      });
      document.getElementById('pdfPrintBtn')?.addEventListener('click', () => {
        if (!currentUrl) return;
        const win = window.open(currentUrl, '_blank', 'noopener,noreferrer');
        if (win) {
          win.addEventListener('load', () => { try { win.print(); } catch (_) {} });
        }
      });
    }
  };
})(window.Portfolio);
