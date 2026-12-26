# Prince Patel — Personal Developer Portfolio (Technical Editorial Edition)

Redesigned, audited, and engineered personal portfolio of **Prince Patel** (`https://github.com/prince-patel-tech`), built with a **Technical Editorial** visual system, 16 token-driven live themes, bespoke illustrated developer character, natural Indian English female audio narration, real KeyDrift live leaderboard integration, verified GitHub projects with real screenshots, sample product posters, original PDF certificates with an interactive viewer, and a zero-build JSON content system compatible with **GitHub Pages**.

## Project Structure
```text
├── index.html                   # Primary semantic production website
├── 404.html                     # Custom static 404 page
├── favicon.svg                  # PP editorial monogram favicon
├── robots.txt / sitemap.xml     # SEO metadata
├── .nojekyll / .gitignore       # Clean GitHub Pages config
├── assets/
│   ├── css/tokens.css           # All 16 themes + High Contrast CSS tokens
│   ├── css/styles.css           # Responsive editorial stylesheet
│   ├── js/                      # Clean modular vanilla ES6 modules
│   ├── audio/                   # prince-introduction.mp3 + WebVTT captions
│   ├── images/                  # Custom developer SVG, OG preview, real project shots
│   ├── posters/                 # Optimized WebP sample posters + thumbnails
│   ├── thumbnails/certs/        # Lazy-loaded WebP thumbnails of original PDFs
│   └── documents/               # Original preserved PDF certificates, awards, results, resume
├── content/                     # Single-source-of-truth JSON data files
├── api-example/                 # Optional secure serverless Gemini proxy template
├── docs/                        # Audit report, QA test report, KeyDrift integration notes
├── HOW-TO-ADD-CERTIFICATES.md   # Easy future certificate workflow
└── HOW-TO-UPDATE-PORTFOLIO.md   # Easy future site update guide
```

## Quick Local Preview
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.

## GitHub Pages Deployment (`prince-patel-tech/My-Profile`)
1. Back up your current `My-Profile` repository files.
2. Copy the contents of this folder into `My-Profile` (keeping `.nojekyll`, `index.html`, `assets/`, `content/`, etc. at the repository root).
3. Ensure **Settings → Pages → Source** is set to `Deploy from a branch` → `main` → `/ (root)`.
4. Verify your live site at `https://prince-patel-tech.github.io/My-Profile/`.
5. **No build tool or paid hosting is required.** Every asset path is relative and safe for subpath deployment (`/My-Profile/`).

## External Access / Optional Setup Needed
1. **GitHub push authorization** (optional): I did not modify your live `My-Profile` repository. Push this folder using GitHub Desktop or `git push` when you are ready.
2. **FormSubmit first-time activation**: After deploying to `https://prince-patel-tech.github.io/My-Profile/`, submit one test message on the Contact Brief form and click FormSubmit's one-time confirmation link sent to `princeroyal4796@gmail.com`.
3. **Optional Gemini AI tools**: See `api-example/README.md` if you wish to deploy a free-tier serverless proxy with `GEMINI_API_KEY` stored securely in host environment variables.
4. **Optional GitHub cleanup**: In your `Snake-Verse` repository settings on GitHub, the `homepage` URL still points to `https://princepatel-patelji.github.io/Snake-Verse/` (HTTP 404). Update it to `https://snake-verse-p.vercel.app/`. In `My-First-Calculator-`, replace the pasted SnackVerse `README.md` with calculator docs.
5. **CUCET scholarship claim**: Provide the official scholarship award letter PDF if you want the 15% / ₹11,100 claim displayed in the Credentials section (the supplied `cert-cucet.pdf` is a LinkedIn profile PDF export).
