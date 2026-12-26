# How to Update Your Portfolio (No Huge HTML Editing Required)

All portfolio data lives in clean JSON files inside **`content/`** and organized media folders inside **`assets/`**.

## Quick Reference Map

| What you want to change | Where to edit |
|---|---|
| Name, hero headline, intro chips, About text, experience, services, skills, AI backend URL | `content/profile.json` |
| Phone, WhatsApp, email, GitHub, LinkedIn, Instagram, form endpoint | `content/socials.json` |
| Projects, live demo URLs, GitHub repo links, screenshots | `content/projects.json` + `assets/images/projects/` |
| Certificates, masterclasses, awards, supporting PDFs | `content/certificates.json` + `assets/documents/` (see `HOW-TO-ADD-CERTIFICATES.md`) |
| Sample posters / graphic design showcase | `content/posters.json` + `assets/posters/` |
| Blog posts & BCA learning notes | `content/blog.json` |
| Resume PDF | Replace `assets/documents/resume/Prince_Patel_Resume.pdf` (and `assets/thumbnails/certs/resume-preview.webp`) |
| Developer character illustration or profile photo | Replace `assets/images/prince-dev-character.svg` (or update `"characterIllustration"` and `<img src>` in `index.html`) |
| Female voice introduction MP3 & captions | Replace `assets/audio/prince-introduction.mp3` and `assets/audio/prince-introduction.vtt` |
| Website color/font themes | `assets/css/tokens.css` & `assets/js/themes.js` |

## Step-by-Step Common Updates

### 1. Change Your Introduction or Experience
Edit `content/profile.json`:
- Update `"heroHeadline"`, `"businessPositioning"`, `"heroSubline"`, `"availability"`, or `"about.paragraphs"`.
- Add or update entries in `"experience"`, `"services"`, or `"skills"`.

### 2. Add a Profile Picture or Replace the Character Illustration
- Place your image in `assets/images/` (recommended: WebP, under 250 KB).
- Update the `<img src="assets/images/...">` inside the `<figure id="characterFrame">` in `index.html`, and update `"characterIllustration"` in `content/profile.json`.

### 3. Update Social Links & Official Email
Edit `content/socials.json`. Changes automatically propagate to the Contact cards, WhatsApp CTAs, enquiry form target, and Footer. *(Never silently change `princeroyal4796@gmail.com` unless you intentionally switch primary email everywhere, including JSON-LD metadata in `index.html`.)*

### 4. Add a New GitHub Project & Live Demo
1. Capture a real screenshot of your working site (save as WebP under `assets/images/projects/my-app.webp`, ~960×600).
2. Add an entry in `content/projects.json`:
   - Set `"liveUrl"` **only if** the site genuinely opens as a working app (not a GitHub Pages Jekyll README fallback).
   - Otherwise set `"liveUrl": ""`, `"status": "Source Code Available"`, `"statusTone": "source"`.

### 5. Add a New Product Poster
1. Optimize your image into WebP (e.g., `assets/posters/my-poster.webp` and `my-poster-thumb.webp`).
2. Add an object inside `content/posters.json` → `"posters"`.
3. Clearly mark sample mockups as `"Sample Design Concept"`.

### 6. Update the Voice Introduction
1. Record or synthesize an updated MP3 narration and save it to `assets/audio/prince-introduction.mp3`.
2. Update `assets/audio/prince-introduction.vtt` with matching timestamps.
3. Update `"voiceIntro.transcript"` in `content/profile.json`.

### 7. Change Default Website Theme
In `assets/js/themes.js`, change the fallback `'editorial-ink'` inside `init()` and `index.html` `<html data-theme="...">` to any theme ID defined in `assets/css/tokens.css` (e.g., `obsidian-studio`, `minimal-swiss`, `spatial-slate`).

### 8. Enable Optional Gemini AI Features Securely
Never paste a Gemini API key into HTML or frontend JavaScript. Follow `api-example/README.md` to deploy a free-tier serverless proxy, then set `"aiBackendUrl"` in `content/profile.json`.

## Testing Locally Before Publishing
Always test through a local HTTP server (browsers block `fetch()` over `file://`):
```bash
python -m http.server 8000
```
Visit `http://localhost:8000` and verify all images, links, themes, PDFs, and mobile layout before pushing to GitHub Pages.
