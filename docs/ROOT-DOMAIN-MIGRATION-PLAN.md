# Root-Domain Migration Plan (`prince-patel-tech.github.io`)

**Current Production URL:** `https://prince-patel-tech.github.io/My-Profile/` (project site / subdirectory)  
**Target Root User Site URL:** `https://prince-patel-tech.github.io/`  
**Repository Checked (Dec 27, 2026):** `prince-patel-tech/prince-patel-tech.github.io` **does not currently exist**.

---

## Why This Matters for Google Search
Google's **Site Name** display feature officially supports domain-level and subdomain-level sites (`https://prince-patel-tech.github.io/`), **not** subdirectory-level paths (`/My-Profile/`). Moving the portfolio to the account's root GitHub Pages repository unlocks proper subdomain-level site-name eligibility alongside cleaner, shorter branding links.

---

## Backup-Safe Migration Steps (Zero Data Loss)
Do **not** delete or overwrite `My-Profile` until the root deployment is verified live.

1. **Create a backup** of `My-Profile`:
   - Download the ZIP from `https://github.com/prince-patel-tech/My-Profile/archive/refs/heads/main.zip`.
2. **Create a brand-new public repository** named exactly:
   ```text
   prince-patel-tech.github.io
   ```
   *(Do not touch `My-Profile`.)*
3. **Copy the complete portfolio files** into the root of `prince-patel-tech.github.io` (keep `.nojekyll`, `index.html`, `404.html`, `favicon.svg`, `projects/`, `assets/`, `content/`, `robots.txt`, `sitemap.xml`).
4. **Update URLs inside the NEW repository only** (replace `https://prince-patel-tech.github.io/My-Profile/` with `https://prince-patel-tech.github.io/` and `/My-Profile/` with `/`):
   - `index.html` (`canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD `@id`/`url`/`image`)
   - `projects/*.html` (all 9 project pages: `canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD)
   - `404.html` (`/My-Profile/` → `/`)
   - `robots.txt` (`Sitemap: https://prince-patel-tech.github.io/sitemap.xml`)
   - `sitemap.xml` (every `<loc>`)
   - `content/profile.json` (`siteUrl`) & `content/projects.json` (`my-profile.liveUrl`)
5. **Enable GitHub Pages** on `prince-patel-tech.github.io` (`Settings → Pages → Deploy from branch → main → / (root)`).
6. **Verify the NEW root site first** (do NOT redirect yet):
   - Confirm HTTP 200 on `https://prince-patel-tech.github.io/`
   - Confirm CSS, JS, `content/*.json`, images, audio, PDFs, `robots.txt`, `sitemap.xml`, and all `/projects/*.html` pages return HTTP 200 with zero console errors.
7. **After verification only:**
   - Add a **new** URL-prefix property `https://prince-patel-tech.github.io/` in Google Search Console, verify it, and submit its `sitemap.xml`.
   - Update your GitHub profile README, LinkedIn Featured & Contact Info, Instagram bio, and Resume PDF to point to `https://prince-patel-tech.github.io/`.
   - **Keep `My-Profile` alive** — update its canonical tags (or add a clean redirect notice with `<link rel="canonical" href="https://prince-patel-tech.github.io/">`) pointing to the matching root URLs so old links do not 404.
