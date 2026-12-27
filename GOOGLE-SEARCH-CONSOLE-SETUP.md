# Google Search Console Setup Guide — Prince Patel

**Official Portfolio URL:** `https://prince-patel-tech.github.io/My-Profile/`  
**Sitemap URL:** `https://prince-patel-tech.github.io/My-Profile/sitemap.xml`  
**Owner Brand:** Prince Patel (`Prince Patel Tech`)

> **Status Note:** Google Search Console is **not** connected to this environment. Ownership verification, sitemap submission, and indexing requests must be completed manually by you in your Google account.

---

## 1. Which Property Type & URL to Add
1. Open [Google Search Console](https://search.google.com/search-console).
2. Click **Add property**.
3. Choose **URL prefix** (not *Domain*, because `github.io` is a shared public suffix you do not control DNS for).
4. Enter the exact canonical URL (including the trailing slash):
   ```text
   https://prince-patel-tech.github.io/My-Profile/
   ```
5. Click **Continue**.

---

## 2. How to Verify Ownership (HTML Meta Tag Method)
1. Under **Other verification methods**, choose **HTML tag**.
2. Copy the `<meta name="google-site-verification" content="...">` tag Google shows you.
3. Open `index.html` in the `My-Profile` repository.
4. Find these two lines near the top of `<head>`:
   ```html
   <!-- Google Search Console Verification: replace YOUR_GSC_VERIFICATION_TOKEN and uncomment after verifying in Search Console -->
   <!-- <meta name="google-site-verification" content="YOUR_GSC_VERIFICATION_TOKEN"> -->
   ```
5. Replace `YOUR_GSC_VERIFICATION_TOKEN` with your real token, uncomment the tag, and commit/push to `main`.
6. Wait ~1–2 minutes for GitHub Pages to finish deploying (`Actions` / `Pages` shows green).
7. Return to Google Search Console and click **Verify**.
   - **Important:** Do **not** remove the verification meta tag after verifying, or ownership will drop on future rechecks.

*(Alternative: Google also offers an HTML verification file upload like `googleXXXXXXXXXXXX.html`. Place it in the root of `My-Profile/` next to `index.html`.)*

---

## 3. Submit Your XML Sitemap
1. Inside Search Console, select your verified property `https://prince-patel-tech.github.io/My-Profile/`.
2. Open **Indexing → Sitemaps** in the left sidebar.
3. Under **Add a new sitemap**, enter:
   ```text
   sitemap.xml
   ```
   *(So the full submitted URL is `https://prince-patel-tech.github.io/My-Profile/sitemap.xml`.)*
4. Click **Submit**.
5. Refresh after a few minutes to confirm status shows **Success** and **10 discovered pages** (homepage + 9 project detail pages).

---

## 4. URL Inspection & Request Indexing Checklist
Run **URL Inspection** (search bar at top of Search Console) on each canonical URL below, click **Test Live URL** to confirm Googlebot can crawl and render it, then click **Request Indexing**:

- [ ] `https://prince-patel-tech.github.io/My-Profile/`
- [ ] `https://prince-patel-tech.github.io/My-Profile/projects/keydrift.html`
- [ ] `https://prince-patel-tech.github.io/My-Profile/projects/focusflow.html`
- [ ] `https://prince-patel-tech.github.io/My-Profile/projects/prince-3d-driving.html`
- [ ] `https://prince-patel-tech.github.io/My-Profile/projects/matrix-calculator.html`
- [ ] `https://prince-patel-tech.github.io/My-Profile/projects/snackverse.html`
- [ ] `https://prince-patel-tech.github.io/My-Profile/projects/pro-3d-calculator.html`
- [ ] `https://prince-patel-tech.github.io/My-Profile/projects/chai-catcher.html`
- [ ] `https://prince-patel-tech.github.io/My-Profile/projects/prince-vote-quiz.html`
- [ ] `https://prince-patel-tech.github.io/My-Profile/projects/portfolio-website.html`

---

## 5. Indexing & Error Monitoring Checklist
After 7–21 days:
- [ ] Check **Indexing → Pages** — confirm valid pages move into **Indexed** and review any **Excluded / Crawled – currently not indexed** entries.
- [ ] Confirm `404.html` or `/api-example/` are **not** indexed.
- [ ] Check **Enhancements / Breadcrumbs** for valid `BreadcrumbList` items on project pages.
- [ ] Validate live markup anytime with:
  - [Google Rich Results Test](https://search.google.com/test/rich-results)
  - [Schema.org Validator](https://validator.schema.org/)
- [ ] Monitor **Performance → Search results** for queries like:
  - `prince-patel-tech`
  - `Prince Patel Tech`
  - `Prince Patel KeyDrift`
  - `Prince Patel Web Developer`
  - `Prince Patel Maharajganj`

---

## 6. Subdirectory Site-Name Limitation Reminder
Because this site lives under `/My-Profile/`, Google's **Site Name** feature does not apply to subdirectory URLs. See `docs/ROOT-DOMAIN-MIGRATION-PLAN.md` for a backup-safe plan to deploy at `https://prince-patel-tech.github.io/` later (without deleting `My-Profile`).
