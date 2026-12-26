# Secure Serverless Setup for Gemini AI Features

GitHub Pages is a **static host**, so it cannot safely store a private `GEMINI_API_KEY`. Placing an API key inside `index.html` or frontend JavaScript exposes it publicly to anyone viewing page source.

## Safe Deployment (Free Tier — Vercel or Cloudflare Workers)

1. Deploy `api-example/gemini.js` as a serverless function (for example, `api/gemini.js` in a separate small Vercel project).
2. In your host's dashboard (**Project Settings → Environment Variables**), add:
   - `GEMINI_API_KEY` = your private Gemini API key from Google AI Studio
   - `ALLOWED_ORIGIN` = `https://prince-patel-tech.github.io`
   - `GEMINI_MODEL` = `gemini-2.5-flash` (optional)
3. Redeploy the serverless function and note its HTTPS URL (e.g., `https://prince-portfolio-api.vercel.app/api/gemini`).
4. Open `content/profile.json` in this portfolio and set:
   ```json
   "aiBackendUrl": "https://prince-portfolio-api.vercel.app/api/gemini"
   ```
5. Push the updated portfolio to GitHub Pages.

## Behavior When Not Configured
When `aiBackendUrl` is empty (`""`), the portfolio operates with 100% honesty:
- It clearly displays **"AI backend not configured yet"** instead of producing fake AI outputs.
- It never claims live Google Search grounding unless an active grounded endpoint returns real citations.
- Standard interactive features (local static calculator/scope helper notice, WhatsApp brief routing, full readable study guides) continue to work normally.
