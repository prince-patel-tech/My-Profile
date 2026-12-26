/* ==========================================================================
   Voice Introduction Player
   Plays real MP3 narration (en-IN-NeerjaExpressiveNeural), with Play/Pause/
   Stop, seek bar, volume, live synced WebVTT captions, transcript & fallback.
   ========================================================================== */
window.Portfolio = window.Portfolio || {};

(function (P) {
  'use strict';

  const CUES = [
    { start: 0.0, end: 6.39, text: 'Meet Prince Patel, a software and web developer from Uttar Pradesh, India.' },
    { start: 6.39, end: 19.89, text: 'He enjoys turning practical problems into useful digital products — from interactive web applications and calculators to typing games, productivity tools, and custom business websites.' },
    { start: 19.89, end: 34.35, text: 'Alongside development, he brings hands-on experience in Zoho CRM support, Excel workflows, customer coordination, and everyday computer troubleshooting from his role at QP Pharma Limited.' },
    { start: 34.35, end: 60.0, text: 'Explore his projects, verified certificates, and learning journey, or connect with him directly to discuss your next digital project.' }
  ];

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  P.voicePlayer = {
    init(voiceData) {
      const dock = document.getElementById('voiceDock');
      const playBtn = document.getElementById('voicePlayBtn');
      const pauseBtn = document.getElementById('voicePauseBtn');
      const stopBtn = document.getElementById('voiceStopBtn');
      const heroTrigger = document.getElementById('heroVoiceBtn');
      const seek = document.getElementById('voiceSeek');
      const vol = document.getElementById('voiceVolume');
      const muteBtn = document.getElementById('voiceMuteBtn');
      const timeEl = document.getElementById('voiceTime');
      const captionEl = document.getElementById('voiceCaption');
      const transcriptEl = document.getElementById('voiceTranscriptText');
      const errEl = document.getElementById('voiceError');
      const charFrame = document.getElementById('characterFrame');
      const statusEl = document.getElementById('voiceStatusText');
      const audio = document.getElementById('introAudio');

      if (!dock || !audio) return;

      if (voiceData?.audioPath) audio.src = P.safeUrl(voiceData.audioPath);
      if (transcriptEl && voiceData?.transcript) transcriptEl.textContent = voiceData.transcript;

      let loadedVttCues = CUES.slice();
      if (voiceData?.captionsPath && location.protocol !== 'file:') {
        fetch(voiceData.captionsPath).then(r => r.ok ? r.text() : '').then(txt => {
          const parsed = parseVtt(txt);
          if (parsed.length) loadedVttCues = parsed;
        }).catch(() => {});
      }

      function parseVtt(vtt) {
        const out = [];
        const blocks = String(vtt || '').replace(/\r/g, '').split('\n\n');
        for (const b of blocks) {
          const lines = b.split('\n').map(l => l.trim()).filter(Boolean);
          const timeLine = lines.find(l => l.includes('-->'));
          if (!timeLine) continue;
          const [a, c] = timeLine.split('-->').map(s => toSec(s.trim()));
          const text = lines.slice(lines.indexOf(timeLine) + 1).join(' ');
          if (text) out.push({ start: a, end: c, text });
        }
        return out;
      }

      function toSec(t) {
        const norm = t.replace(',', '.');
        const parts = norm.split(':').map(Number);
        if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
        if (parts.length === 2) return parts[0] * 60 + parts[1];
        return 0;
      }

      function setPlayingState(playing) {
        dock.classList.toggle('is-playing', playing);
        charFrame?.classList.toggle('is-speaking', playing);
        if (statusEl) statusEl.textContent = playing ? 'Playing narration' : (audio.currentTime > 0 ? 'Paused' : 'Ready to play');
        if (heroTrigger) heroTrigger.textContent = playing ? 'Pause Introduction' : 'Hear My Introduction';
      }

      function updateCaption() {
        if (!captionEl) return;
        const t = audio.currentTime;
        const active = loadedVttCues.find(c => t >= c.start && t <= c.end);
        if (active) captionEl.textContent = active.text;
        else if (t === 0) captionEl.textContent = 'Press Play to hear an Indian English female narrator introduce Prince Patel and his work.';
      }

      async function playAudio() {
        if (errEl) errEl.hidden = true;
        try {
          await audio.play();
          setPlayingState(true);
        } catch (err) {
          setPlayingState(false);
          if (errEl) {
            errEl.hidden = false;
            errEl.textContent = 'Audio playback was blocked or the MP3 file could not load. Please read the full transcript below or check assets/audio/prince-introduction.mp3.';
          }
        }
      }

      function pauseAudio() {
        audio.pause();
        setPlayingState(false);
      }

      function stopAudio() {
        audio.pause();
        audio.currentTime = 0;
        if (seek) seek.value = '0';
        if (timeEl) timeEl.textContent = `0:00 / ${fmtTime(audio.duration)}`;
        updateCaption();
        setPlayingState(false);
        if (statusEl) statusEl.textContent = 'Ready to play';
      }

      playBtn?.addEventListener('click', playAudio);
      pauseBtn?.addEventListener('click', pauseAudio);
      stopBtn?.addEventListener('click', stopAudio);
      heroTrigger?.addEventListener('click', () => {
        if (audio.paused) {
          dock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          playAudio();
        } else {
          pauseAudio();
        }
      });

      audio.addEventListener('loadedmetadata', () => {
        if (timeEl) timeEl.textContent = `0:00 / ${fmtTime(audio.duration)}`;
      });

      audio.addEventListener('timeupdate', () => {
        if (seek && audio.duration) seek.value = String((audio.currentTime / audio.duration) * 100);
        if (timeEl) timeEl.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
        updateCaption();
      });

      audio.addEventListener('ended', () => {
        stopAudio();
        if (statusEl) statusEl.textContent = 'Finished — Replay anytime';
      });

      audio.addEventListener('error', () => {
        setPlayingState(false);
        if (errEl) {
          errEl.hidden = false;
          errEl.textContent = 'Unable to load assets/audio/prince-introduction.mp3 right now. The full introduction transcript is available below.';
        }
      });

      seek?.addEventListener('input', () => {
        if (audio.duration) {
          audio.currentTime = (Number(seek.value) / 100) * audio.duration;
          updateCaption();
        }
      });

      vol?.addEventListener('input', () => {
        audio.volume = Number(vol.value);
        audio.muted = audio.volume === 0;
        if (muteBtn) muteBtn.textContent = audio.muted ? 'Unmute' : 'Mute';
      });

      muteBtn?.addEventListener('click', () => {
        audio.muted = !audio.muted;
        muteBtn.textContent = audio.muted ? 'Unmute' : 'Mute';
      });
    }
  };
})(window.Portfolio);
