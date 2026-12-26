/**
 * Optional Serverless Proxy for Prince Patel Portfolio AI Features
 * Compatible with Vercel Functions (/api/gemini.js) or Netlify Functions (with tiny wrapper).
 *
 * SECURITY:
 * - Store GEMINI_API_KEY exclusively in your host's Environment Variables / Secrets.
 * - NEVER expose GEMINI_API_KEY inside index.html, frontend JS, or GitHub commits.
 * - Restrict ALLOWED_ORIGIN to your deployed portfolio URL to prevent abuse.
 */

const ALLOWED_TASKS = new Set(['scope', 'study-note', 'job-match', 'assistant']);

const SYSTEM_PROMPT = `You are a concise, factual assistant for Prince Patel's portfolio website.
Verified facts only:
- Name: Prince Patel (Uttar Pradesh, India; BCA student; Software & Web Developer).
- Experience: CRM Support Executive at QP Pharma Limited (March 2025 – January 2026) — customer communication, order tracking, invoice/quotation coordination, logistics coordination, Zoho CRM workflows.
- Skills: C, Python fundamentals, JavaScript, HTML5, CSS3, Tailwind CSS, GitHub, VS Code, Zoho CRM, Microsoft Excel, Advanced Excel, Excel + AI.
- Verified Credentials: DEO Mastery (96%, Best Computer Technology), ADCA (87.56%, Grade A+, Rama Technical Institute), Microsoft Excel with A.I. Masterclass (87% exam, Skill Course), TCS iON Career Edge – Young Professional, HTML Essentials (Cisco/JS Institute), Introduction to Data Science (Cisco), Deloitte Data Analytics Job Simulation (Forage), What Is Generative AI? (LinkedIn Learning), Python (Mind Luster), Nestlé E-learning 2026 Resilience, Semrush SMM & SEO crash courses, Maharajganj Talent Search 3rd Rank (Nov 2019).
- Contact: WhatsApp +91 7268842331 | Email princeroyal4796@gmail.com | GitHub https://github.com/prince-patel-tech.
Never invent testimonials, revenue numbers, degrees, scholarships, or unverified claims.`;

// Simple in-memory rate limit (per serverless instance)
const ipHits = new Map();
function isRateLimited(ip) {
  const now = Date.now();
  const windowMs = 60_000;
  const maxReqs = 12;
  const hits = (ipHits.get(ip) || []).filter(t => now - t < windowMs);
  if (hits.length >= maxReqs) return true;
  hits.push(now);
  ipHits.set(ip, hits);
  return false;
}

export default async function handler(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || 'https://prince-patel-tech.github.io';
  const origin = req.headers.origin || '';
  if (origin === allowedOrigin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'AI backend not configured. Set GEMINI_API_KEY in hosting environment secrets.'
    });
  }

  const clientIp = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const task = String(body.task || '').trim();
    const prompt = String(body.prompt || '').trim().slice(0, 1500);

    if (!ALLOWED_TASKS.has(task) || !prompt) {
      return res.status(400).json({ error: 'Invalid task or empty prompt.' });
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const taskPrefix = {
      scope: 'Create a practical project scope plan (deliverables, rough stack, realistic beginner-freelancer timeline) in plain structured text for this client request:\n',
      'study-note': 'Write a concise, clear study note with key points and one tiny example for a BCA / web development learner on:\n',
      'job-match': 'Compare this job description honestly against Prince Patel’s verified background (do not invent skills or scores). List matching strengths, gaps to learn, and a short 3-sentence cover note:\n',
      assistant: 'Answer this visitor question accurately and concisely:\n'
    }[task];

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const upstream = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ parts: [{ text: taskPrefix + prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 700 }
      })
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      console.error('Gemini upstream error:', upstream.status, errText.slice(0, 200));
      return res.status(502).json({ error: 'Upstream AI provider returned an error.' });
    }

    const data = await upstream.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!reply) return res.status(502).json({ error: 'Empty AI response.' });

    return res.status(200).json({ reply, model, grounded: false });
  } catch (err) {
    console.error('Gemini proxy error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
