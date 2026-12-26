# KeyDrift — Live Game Top 10 Integration Notes

## How It Works Now
The old fake **"Recent Players History & Top 10 Leaderboard"** section (with hardcoded placeholder names like Aman Verma, Rohit Sharma, Priya Singh, and localStorage scores for Number Guessing Game / Matrix Speed Challenge) has been **completely removed**.

It is replaced by **`#keydrift` — KeyDrift — Live Game Top 10**, which connects directly **read-only** to KeyDrift's public Supabase backend (`Prince-Typing` repo):

- **Supabase URL**: `https://nwkbrpbhkvlkmychrbje.supabase.co`
- **Public Key Type**: `sb_publishable_...` (RLS-protected publishable/anon key already published inside `https://github.com/prince-patel-tech/Prince-Typing/blob/main/config/supabase-config.js`)
- **Primary Endpoint**: `POST /rest/v1/rpc/get_leaderboard` with body `{ "period": "all" | "month" | "week", "max_rows": 10 }`
- **Fallback Endpoint**: `GET /rest/v1/leaderboard_public?order=best_wpm.desc,best_accuracy.desc,wins.desc&limit=10` (used for `all` time if the RPC is unavailable)

## Security Verification
- **NO `service_role` key** is present anywhere in this repository or ZIP.
- **Read-only access only** — visitors cannot submit or tamper with scores from the portfolio site.
- Note that inside Prince's `Prince-Typing` GitHub repo, `config/supabase-config.js` currently declares `window.KEYDRIFT_CONFIG` twice (an empty template first, then the active Supabase block). That repo works, and cleaning up the top empty block is optional maintenance.
- During our audit on `2026-12-26`, the live database returned **1 genuine player account** (`engr_prince_patel`, best 110 WPM, 97.7% accuracy, 102–104 races). The UI shows that exact real record and explicitly marks slots #2–#10 as open to claim by racing on KeyDrift — **zero fake users are ever fabricated.**

## If the Live Server Is Offline or Moved
If Supabase is unreachable or you change KeyDrift's Supabase project:
1. Update `keydrift.supabaseUrl` and `keydrift.supabasePublishableKey` in `content/profile.json`.
2. Ensure Row Level Security (RLS) allows anonymous `EXECUTE` on `get_leaderboard` and/or `SELECT` on `leaderboard_public`.
3. Never place a `service_role` key in `content/profile.json` or any frontend file.
