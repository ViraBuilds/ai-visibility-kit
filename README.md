# AI Visibility Kit

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![No backend](https://img.shields.io/badge/backend-none-brightgreen)
![Zero CDNs](https://img.shields.io/badge/external%20requests-zero-blueviolet)

A free, browser-only starter kit that helps small businesses become readable and quotable by AI assistants — ChatGPT, Gemini, Perplexity and friends. Fill in your business once, get six ready-to-use outputs, ship them to your site.

> **Honest limits, up front:** this kit **prepares** your site for AI answers. It does **not** track rankings, and it cannot **guarantee** that any AI assistant will mention you. `llms.txt` is an emerging convention — no assistant is required to read it. The 20 buyer questions are a **manual** spot-check, not automated tracking.

![Live demo screenshot of AI Visibility Kit](https://api.microlink.io/?url=https%3A%2F%2Fvirabuilds.github.io%2Fai-visibility-kit%2F&screenshot=true&meta=false&embed=screenshot.url)

*(Screenshot served by microlink.io. If it does not render, open the live demo directly: https://virabuilds.github.io/ai-visibility-kit/)*

- **Live demo:** https://virabuilds.github.io/ai-visibility-kit/
- **Repository:** https://github.com/ViraBuilds/ai-visibility-kit
- **No signup · no backend · no cookies · no external requests** — your data never leaves your browser

## Why this exists

AI-answer optimisation ("AEO") trackers typically cost **$50–$499 per month**. Most small businesses do not need another dashboard — they need the handful of things an AI assistant actually reads when someone asks *"best barber in Manchester"*:

1. Clear, current facts (name, area, hours, services, prices)
2. Machine-readable schema (LocalBusiness, FAQPage)
3. A robots.txt that welcomes AI crawlers
4. A way to check, occasionally, whether they show up in answers

This kit generates all of that in one page, for free — and tells you plainly what it cannot do.

## What it generates

| Output | What it is | Where it goes |
| --- | --- | --- |
| `llms.txt` | Markdown summary of your business | Site root: `https://yoursite.com/llms.txt` |
| LocalBusiness JSON-LD | `<script type="application/ld+json">` block | Inside `<head>` of your homepage |
| FAQPage JSON-LD | `<script type="application/ld+json">` block | `<head>` of the page with the visible FAQ |
| robots.txt AI snippet | Allow-rules + plain-English notes per AI crawler | Merge into your existing `robots.txt` |
| 20 buyer questions | Questions real customers type into AI chat | Paste into ChatGPT / Gemini / Perplexity manually |
| Checklist | 10 plain steps with saved checkboxes | Follow it; ticks persist in your browser |

Each output has **Copy** and **Download** buttons. A **Download all (.zip)** button bundles everything — the ZIP is built in your browser with a tiny built-in writer (stored, uncompressed, no libraries).

## Who it's for

Small service businesses — barbers, salons, clinics, cafés, plumbers, electricians, gyms, garages, bakeries, restaurants — plus freelancers and local shops that want AI assistants to describe them accurately without paying a monthly tracker fee.

## How to use each output (exact placement)

### 1. `llms.txt`
- Download the file and upload it to your **site root** (the same place as `index.html`).
- Verify: `https://yoursite.com/llms.txt` opens and shows your details.
- Keep it updated when prices or hours change.
- Honest note: some AI assistants look for this file; none are required to, and it does not influence any ranking.

### 2. LocalBusiness JSON-LD
- Click **Copy**, then paste the whole `<script type="application/ld+json">…</script>` block into your homepage HTML **just before `</head>`**.
- If your CMS has a dedicated SEO / head-code field, that is usually the right place.
- Verify: run your URL through https://validator.schema.org/ and confirm no errors.

### 3. FAQPage JSON-LD
- Paste the block into the `<head>` of the page where those questions are **visible** (FAQ page, service page, or homepage).
- The schema must mirror text users can actually see — never add hidden FAQs.
- Verify with https://validator.schema.org/.
- Honest note: Google fully removed FAQ rich results from Search on May 7, 2026 (after restricting them in 2023 to well-known authoritative government and health sites), so FAQPage markup no longer earns a Google FAQ rich result for ordinary or small-business sites. It remains valid, harmless schema.org that other assistants and tools can read, and the visible Q&A text on your page is what helps most. No tool can promise of a rich result, citation, or mention.

### 4. robots.txt AI snippet
- Open your existing `robots.txt` at `https://yoursite.com/robots.txt` (or create one at the site root).
- **Merge** the allow-blocks into it — do not delete rules you already have.
- Each block carries a plain-English comment explaining the crawler: GPTBot, ChatGPT-User, OAI-SearchBot, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended, Amazonbot, Meta-ExternalAgent.
- Honest note: listing a bot with `Allow: /` only confirms the default. robots.txt is honoured voluntarily and cannot force citations. `Google-Extended` controls only whether your content may be used for training future Gemini models and grounding Gemini responses outside Search — it does not control inclusion or ranking in Google Search, and it does not control AI Overviews or AI Mode (Google points site owners to the generative-AI controls in Search Console for that). Allowing it does not boost Search or AI Overview visibility; disallowing it will not keep a business out of Google's AI answers. If you ever want to *block* Gemini's use of your content, flip Google-Extended to `Disallow`.

### 5. 20 buyer questions
- Click **Copy all 20**, then paste them one at a time into ChatGPT, Gemini and Perplexity.
- Note when your business appears, when competitors appear, and when the answer is wrong.
- This is a **manual spot-check**. The kit does not automate it, does not store results, and does not produce ranking data. Repeat monthly.

### 6. Checklist
- Ten plain steps: file placement, visible prices/hours text, Google Business Profile, reviews, name/address/phone consistency, regenerating after changes.
- Ticks are saved in your browser's localStorage. Use **Reset checks** to start over, or download the checklist as a text file.

## Getting started

**Online:** open the [live demo](https://virabuilds.github.io/ai-visibility-kit/) — a sample business (a fictional barber) is preloaded; replace it with your details.

**Locally:** download or clone this repo and open `index.html` — no build step, no dependencies, no server needed.

**Deploy your own copy (GitHub Pages):**
1. Push these files to a repository (root).
2. Repository → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
3. Your copy goes live at `https://<user>.github.io/<repo>/`.

## Features

- Live preview tabs — every output regenerates as you type
- Validation: URL auto-prefixes `https://`, warns on empty name/URL, missing services or FAQs
- Sample business preloaded (clearly marked as a sample, on example.com)
- Autosave to localStorage + JSON export/import of your inputs
- Services, FAQs and links: add, edit, delete, reorder
- Download-all ZIP built client-side (stored, uncompressed — honest, dependency-free)
- Mobile friendly (tested at 390px), keyboard-accessible tabs, system fonts only
- Zero external requests: no CDN, no analytics, no web fonts, no cookies

## Privacy

All data lives in your browser's localStorage. Nothing is sent to any server — there is no backend. Use **Export JSON** to back up or move your details between devices, and **Import JSON** to restore them.

## What this tool does NOT do

- It does **not** track rankings — not in Google, not in AI answers, nowhere.
- It does **not** automate the buyer-question checks; you paste them yourself.
- It does **not** guarantee mentions, citations, traffic or rankings in any assistant or search engine.
- `llms.txt` is an emerging convention (llmstxt.org), not a standard every assistant reads.
- robots.txt is honoured voluntarily by compliant crawlers; it cannot compel anything.

## FAQ

**Will ChatGPT recommend me after I do this?**
Maybe, eventually — no one can honestly promise that. You are making your facts easy to read and quote, which is the part you control.

**Does the JSON-LD go on every page?**
LocalBusiness on the homepage (or every page if your CMS makes that easy); FAQPage only on pages where the FAQ is visible.

**Where is my data stored?**
In your browser only (localStorage). Clearing browser data removes it — use Export JSON as a backup.

## Donate

If this kit saved you time or money, a small donation is appreciated:

- **TON:** `UQAdlJHWw-2wkhmYEQDVb-bfsNdwKEFfF5T4MtuBSw5GJrdD`
- **EVM:** `0xf38cAF0757B611fD625cA2c392b24D79025D62c9`

## License

[MIT](LICENSE) — © 2026 ViraBuilds
