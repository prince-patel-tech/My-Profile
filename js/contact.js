/* ==========================================================================
   Contact Channels, Validated Brief Form, WhatsApp & Real .ICS Booking
   Uses official email princeroyal4796@gmail.com consistently. Zero fake success!
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  const SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '05:30 PM', '06:30 PM'];

  function parseSlotToUtcIso(dateStr, timeLabel) {
    // dateStr: YYYY-MM-DD, timeLabel: "11:30 AM" IST (+05:30)
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
    const t = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeLabel || '');
    if (!m || !t) return null;
    let h = Number(t[1]) % 12;
    if (t[3].toUpperCase() === 'PM') h += 12;
    const min = Number(t[2]);
    // Convert IST (UTC+5:30) to UTC timestamp
    const utcMs = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), h - 5, min - 30, 0);
    const fmt = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    return { start: fmt(utcMs), end: fmt(utcMs + 30 * 60 * 1000) };
  }

  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }

  P.contact = {
    init(socials, services) {
      const channelsEl = document.getElementById('contactChannels');
      const serviceSelect = document.getElementById('briefService');
      const form = document.getElementById('projectBriefForm');
      const feedback = document.getElementById('briefFeedback');
      const waBriefBtn = document.getElementById('briefWhatsappBtn');
      const submitBtn = document.getElementById('briefSubmitBtn');

      const waNum = socials?.whatsappNumber || '917268842331';
      const email = socials?.email || 'princeroyal4796@gmail.com';
      const formEndpoint = socials?.formEndpoint || `https://formsubmit.co/${email}`;

      if (channelsEl && socials) {
        const channels = [
          { lbl: 'WhatsApp Direct', val: socials.phoneDisplay, href: `${socials.whatsappUrl}?text=${encodeURIComponent('Hi Prince! I visited your portfolio and would like to discuss a project.')}` },
          { lbl: 'Primary Email', val: socials.email, href: `mailto:${socials.email}` },
          { lbl: 'LinkedIn', val: 'linkedin.com/in/prince-patel-141700354', href: socials.linkedinUrl },
          { lbl: 'GitHub', val: `github.com/${socials.githubUsername}`, href: socials.githubUrl },
          { lbl: 'Instagram', val: '@i_t_s__official__prince', href: socials.instagramUrl }
        ];
        channelsEl.innerHTML = channels.map(ch => `
          <a href="${P.safeUrl(ch.href)}" ${ch.href.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''} class="panel channel-item">
            <div style="min-width:0;">
              <div class="channel-item__lbl">${P.esc(ch.lbl)}</div>
              <div class="channel-item__val">${P.esc(ch.val)}</div>
            </div>
            <span class="mono-label" aria-hidden="true">↗</span>
          </a>
        `).join('');
      }

      if (serviceSelect && Array.isArray(services)) {
        serviceSelect.innerHTML = services.map(s => `<option value="${P.esc(s.title)}">${P.esc(s.title)}</option>`).join('') +
          '<option value="Other / General Enquiry">Other / General Enquiry</option>';
      }

      function clearErrors() {
        form?.querySelectorAll('.field-error').forEach(el => { el.textContent = ''; });
      }
      function setErr(id, msg) {
        const el = document.getElementById(id);
        if (el) el.textContent = msg;
      }

      function getFormValues() {
        return {
          name: document.getElementById('briefName')?.value.trim() || '',
          email: document.getElementById('briefEmail')?.value.trim() || '',
          phone: document.getElementById('briefPhone')?.value.trim() || '',
          service: document.getElementById('briefService')?.value || '',
          desc: document.getElementById('briefDesc')?.value.trim() || '',
          hp: document.getElementById('briefWebsiteHp')?.value || '',
          file: document.getElementById('briefFile')?.files?.[0] || null
        };
      }

      function validate(v) {
        clearErrors();
        let ok = true;
        if (v.name.length < 2) { setErr('errName', 'Please enter your name (at least 2 characters).'); ok = false; }
        if (!validEmail(v.email)) { setErr('errEmail', 'Please enter a valid email address.'); ok = false; }
        const digits = v.phone.replace(/\D/g, '');
        if (v.phone && (digits.length < 10 || digits.length > 15)) {
          setErr('errPhone', 'Enter a valid WhatsApp/phone number (10–15 digits) or leave blank.');
          ok = false;
        }
        if (v.desc.length < 15) { setErr('errDesc', 'Please share at least a short description (15+ characters).'); ok = false; }
        if (v.file && v.file.size > 5 * 1024 * 1024) {
          setErr('errFile', 'Attachment must be 5 MB or smaller.');
          ok = false;
        }
        return ok;
      }

      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const v = getFormValues();
        if (v.hp) return; // Honeypot spam trap
        if (!validate(v)) {
          if (feedback) {
            feedback.hidden = false;
            feedback.className = 'form-feedback form-feedback--err';
            feedback.textContent = 'Please fix the highlighted fields before submitting.';
          }
          return;
        }

        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
        if (feedback) {
          feedback.hidden = false;
          feedback.className = 'form-feedback';
          feedback.textContent = 'Submitting project brief to FormSubmit email relay…';
        }

        const ajaxUrl = formEndpoint.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/');
        const fd = new FormData(form);
        fd.set('_subject', `New Portfolio Inquiry — ${v.service} (${v.name})`);
        fd.set('_template', 'table');

        try {
          const res = await fetch(ajaxUrl, {
            method: 'POST',
            body: fd,
            headers: { Accept: 'application/json' }
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && (data.success === 'true' || data.success === true)) {
            if (feedback) {
              feedback.className = 'form-feedback form-feedback--ok';
              feedback.textContent = `Submitted! FormSubmit confirmed dispatch to ${email}. (Note: On the very first live submission from a new domain, FormSubmit requires a one-time activation click inside Prince’s inbox.)`;
            }
            form.reset();
          } else {
            throw new Error(data.message || `Relay returned HTTP ${res.status}`);
          }
        } catch (err) {
          const mailto = `mailto:${email}?subject=${encodeURIComponent(`Project Brief: ${v.service} — ${v.name}`)}&body=${encodeURIComponent(`Name: ${v.name}\nEmail: ${v.email}\nWhatsApp: ${v.phone}\nService: ${v.service}\n\n${v.desc}`)}`;
          const wa = `https://wa.me/${waNum}?text=${encodeURIComponent(`Hi Prince! Project Brief:\nName: ${v.name}\nEmail: ${v.email}\nWhatsApp: ${v.phone}\nService: ${v.service}\nBrief: ${v.desc}`)}`;
          if (feedback) {
            feedback.className = 'form-feedback form-feedback--err';
            feedback.innerHTML = `Could not confirm automatic email delivery (${P.esc(err.message)}). Nothing was falsely marked sent. Send directly via <a href="${P.safeUrl(wa)}" target="_blank" rel="noopener noreferrer"><strong>WhatsApp</strong></a> or <a href="${P.safeUrl(mailto)}"><strong>Email App</strong></a>.`;
          }
        } finally {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Submit Project Brief'; }
        }
      });

      waBriefBtn?.addEventListener('click', () => {
        const v = getFormValues();
        const msg = `Hi Prince! New enquiry from your portfolio:\n\nName: ${v.name || 'Visitor'}\nEmail: ${v.email || '—'}\nWhatsApp: ${v.phone || '—'}\nService: ${v.service || 'General'}\nBrief: ${v.desc || 'I would like to discuss a project.'}`;
        window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      });

      // Prefill service CTA from Services grid
      document.getElementById('servicesGrid')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-prefill-service]');
        if (!btn) return;
        if (serviceSelect) serviceSelect.value = btn.dataset.prefillService;
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        P.toast(`Selected "${btn.dataset.prefillService}" in enquiry form.`);
      });

      // Consultation booking modal with real .ICS date/time export
      const bookingModal = document.getElementById('bookingModal');
      const slotGrid = document.getElementById('bookingSlotGrid');
      const dateInput = document.getElementById('bookDate');
      const bookingForm = document.getElementById('bookingForm');
      const bookingResult = document.getElementById('bookingResult');
      let selectedSlot = SLOTS[1];

      function renderSlots() {
        if (!slotGrid) return;
        slotGrid.innerHTML = SLOTS.map(s => `<button type="button" class="slot-btn" data-slot="${P.esc(s)}" aria-pressed="${s === selectedSlot}">${P.esc(s)} IST</button>`).join('');
      }

      function openBooking() {
        if (dateInput && !dateInput.value) {
          const tomorrow = new Date(Date.now() + 86400000);
          dateInput.value = tomorrow.toISOString().split('T')[0];
          dateInput.min = new Date().toISOString().split('T')[0];
        }
        renderSlots();
        if (bookingResult) bookingResult.hidden = true;
        if (bookingForm) bookingForm.hidden = false;
        P.openModal(bookingModal);
      }

      document.querySelectorAll('[data-open-booking]').forEach(btn => btn.addEventListener('click', openBooking));
      document.getElementById('bookingCloseBtn')?.addEventListener('click', () => P.closeModal(bookingModal));
      slotGrid?.addEventListener('click', (e) => {
        const b = e.target.closest('[data-slot]');
        if (!b) return;
        selectedSlot = b.dataset.slot;
        renderSlots();
      });

      let latestBooking = null;
      bookingForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('bookName')?.value.trim() || '';
        const bEmail = document.getElementById('bookEmail')?.value.trim() || '';
        const phone = document.getElementById('bookPhone')?.value.trim() || '';
        const date = dateInput?.value || '';
        const topic = document.getElementById('bookTopic')?.value.trim() || 'Project Consultation';
        if (!name || !validEmail(bEmail) || !date) {
          P.toast('Please fill name, valid email, and date.');
          return;
        }
        const utc = parseSlotToUtcIso(date, selectedSlot);
        latestBooking = { name, email: bEmail, phone, date, time: selectedSlot, topic, utc };
        bookingForm.hidden = true;
        if (bookingResult) {
          bookingResult.hidden = false;
          const waMsg = `Hi Prince! I'd like to request a consultation:\nName: ${name}\nEmail: ${bEmail}\nPhone: ${phone || '—'}\nPreferred Slot: ${date} at ${selectedSlot} IST\nTopic: ${topic}`;
          bookingResult.innerHTML = `
            <div class="form-feedback form-feedback--ok" style="margin-top:0;">
              <strong>Consultation request prepared (not auto-booked on a live calendar).</strong><br>
              Please confirm this slot with Prince on WhatsApp or email, and download the <code>.ICS</code> invite for your own calendar.
            </div>
            <dl style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem; margin:1rem 0; font-size:0.86rem;">
              <div><dt class="mono-label">Name</dt><dd style="margin:0.15rem 0 0; font-weight:600;">${P.esc(name)}</dd></div>
              <div><dt class="mono-label">Slot (IST)</dt><dd style="margin:0.15rem 0 0; font-weight:600;">${P.esc(date)} · ${P.esc(selectedSlot)}</dd></div>
              <div><dt class="mono-label">Email</dt><dd style="margin:0.15rem 0 0;">${P.esc(bEmail)}</dd></div>
              <div><dt class="mono-label">Topic</dt><dd style="margin:0.15rem 0 0;">${P.esc(topic)}</dd></div>
            </dl>
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
              <button type="button" class="btn btn--primary btn--sm" id="dlIcsBtn">Download .ICS Calendar File</button>
              <a href="https://wa.me/${waNum}?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn--accent btn--sm">Confirm via WhatsApp ↗</a>
              <button type="button" class="btn btn--sm" id="bookResetBtn">Edit Slot</button>
            </div>
          `;
          document.getElementById('dlIcsBtn')?.addEventListener('click', () => {
            if (!latestBooking?.utc) return;
            const ics = [
              'BEGIN:VCALENDAR',
              'VERSION:2.0',
              'PRODID:-//Prince Patel//Consultation Request//EN',
              'BEGIN:VEVENT',
              `UID:${Date.now()}@prince-patel-tech.github.io`,
              `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')}`,
              `DTSTART:${latestBooking.utc.start}`,
              `DTEND:${latestBooking.utc.end}`,
              `SUMMARY:Consultation with Prince Patel — ${latestBooking.topic}`,
              `DESCRIPTION:Requested by ${latestBooking.name} (${latestBooking.email}${latestBooking.phone ? ', ' + latestBooking.phone : ''}). Pending confirmation via WhatsApp ${socials.phoneDisplay}.`,
              'END:VEVENT',
              'END:VCALENDAR'
            ].join('\r\n');
            const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `prince-patel-consultation-${latestBooking.date}.ics`;
            a.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            P.toast('Calendar .ICS downloaded with your chosen date & time.');
          });
          document.getElementById('bookResetBtn')?.addEventListener('click', () => {
            bookingResult.hidden = true;
            bookingForm.hidden = false;
          });
        }
      });
    }
  };
})(window.Portfolio);
