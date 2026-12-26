# QA & Automated Testing Report — Prince Patel Portfolio

**Test Date:** 2026-12-26  
**Browser:** Google Chrome `159.0.8154.113` (headless CDP) over local HTTP with byte-range streaming (`Accept-Ranges: bytes`)  
**Static Validation:** Node.js `v24.22.0` (`node --check`) + Python `3.11.9` asset/JSON/security checks

---

## Automated Results Summary

| Category | Result | Evidence |
|---|---|---|
| JavaScript syntax (`node --check`) | **PASS (12/12)** | All 11 frontend modules + `api-example/gemini.js` valid |
| JSON schema & local path checks | **PASS (6/6)** | `profile`, `socials`, `projects`, `certificates`, `posters`, `blog` — 0 missing files |
| HTML refs, IDs, anchors | **PASS (17/17)** | 0 missing refs, 0 duplicate IDs, 0 broken `#anchors` |
| Security & credential audit | **PASS** | 0 `AIza` keys, 0 `service_role`, 0 `princepatel.tech@gmail.com`, 0 fake testimonials, 0 mock leaderboard users |
| Console errors / JS exceptions | **PASS (0 / 0)** | `consoleErrors: []`, `exceptions: []` |
| Failed network requests (>=400) | **PASS (0)** | `networkErrors: []` |
| Image rendering (all sections) | **PASS (30/30)** | `brokenImgs: []` |
| Voice narration MP3 (`en-IN-NeerjaExpressiveNeural`) | **PASS** | `duration: 44.14s`, `readyState: 4`, `error: null` |
| KeyDrift live Supabase Top 10 | **PASS** | `1 real player ranked · Live (Supabase RPC)` — `#1 Prince Patel (@engr_prince_patel) 110 WPM · 97.7% · 102 races` |
| Theme switching & persistence | **PASS** | `editorial-ink` → `obsidian-studio` (`rgb(16, 15, 13)`) → `brutalism` (`rgb(246, 233, 75)`) → persisted across reload |
| PDF Viewer modal (Certificate + Resume) | **PASS** | Rendered real `<canvas>` via PDF.js (`Page 1 / 1`), zoom/page/fullscreen/print/download controls + timeout native fallback |
| Poster lightbox | **PASS** | `Grocery & Daily Essentials Store (1/9)`, `imgLoaded: true` |
| Contact form validation | **PASS** | Name, Email, and Description error messages trigger accurately |
| Consultation `.ICS` booking modal | **PASS** | Opens cleanly, generates real UTC `.ICS` button with honest confirmation note |
| External GitHub repo/Pages verification | **PASS (18 repos checked)** | 12 live verified apps linked; `prince-vote-quiz` labeled Source Code Available; SnackVerse pointed to `https://snake-verse-p.vercel.app/` (HTTP 200) |

## Responsive Horizontal Overflow Matrix

| Viewport | `innerWidth` | `scrollWidth` | Overflow? |
|---|---|---|---|
| 360×844 (small Android) | 360 | 360 | **No** |
| 375×844 (iPhone SE/Mini) | 375 | 375 | **No** |
| 390×844 (iPhone 14/15) | 390 | 390 | **No** |
| 430×844 (large phone) | 430 | 430 | **No** |
| 768×900 (tablet) | 768 | 753 | **No** |
| 1366×900 (laptop) | 1366 | 1351 | **No** |
| 1440×900 (desktop) | 1440 | 1425 | **No** |

## Complete Requirements Checklist
- [x] Website opens successfully with zero console/network errors.
- [x] Hero section displays Prince Patel, positioning line, and business line clearly.
- [x] Smooth letter-by-letter hero name animation works (reduced-motion safe).
- [x] Custom editorial developer SVG character renders crisply with subtle idle motion.
- [x] Female Indian English narration (`assets/audio/prince-introduction.mp3`, 44.14s) loads with Play/Pause/Stop/Seek/Volume/Captions/Transcript.
- [x] About section & QP Pharma Limited experience match verified facts accurately.
- [x] No unverified CUCET 15% / ₹11,100 claim or invented skill percentages appear.
- [x] All 8 services include practical use cases, tech, Contact CTA, and WhatsApp links.
- [x] Featured projects reflect verified repos under `github.com/prince-patel-tech` with real screenshots.
- [x] Theme Studio preview cards reflect each of the 16 distinct themes, switch site-wide, and persist after refresh.
- [x] All 9 genuine sample posters load in optimized WebP with zero missing slots or fake quotes.
- [x] All 13 unique certificates/awards load via `content/certificates.json` with lazy WebP thumbnails, PDF Preview canvas, Download PDF, and zero duplicates.
- [x] Resume PDF previews and downloads cleanly.
- [x] Old Recent Players History is removed and replaced with real live KeyDrift Top 10 via Supabase RPC.
- [x] LinkedIn, Instagram, GitHub, WhatsApp, and official email (`princeroyal4796@gmail.com`) are consistent everywhere.
- [x] Project brief form validates, has spam honeypot, honest FormSubmit status feedback, and WhatsApp fallback.
- [x] Consultation booking generates accurate dynamic `.ICS` dates/times with honest notice.
- [x] AI Lab exposes zero API keys and honestly reports serverless configuration requirement.
- [x] Desktop, tablet, and mobile (360–1440px) have zero horizontal overflow.

## External Items Not Testable Without Live Deployment / Secrets
- **FormSubmit end-to-end inbox delivery**: Requires deploying on GitHub Pages and clicking FormSubmit's one-time activation link in `princeroyal4796@gmail.com`.
- **Live Gemini AI replies**: Disabled honestly until `api-example/gemini.js` is deployed with `GEMINI_API_KEY` stored in hosting environment secrets.
- **Physical Android Chrome PDF rendering check**: Emulated 360–430px viewports passed; mobile PDF fallback displays crisp WebP thumbnail + native PDF Download/New Tab buttons automatically.
