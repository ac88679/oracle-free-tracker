<div align="center">

<img src="./docs/logo.svg" alt="NoABC Logo" width="68" height="68" />

# NoABC · Will OCI Let You In Today?

**Community-driven Oracle Cloud Always Free signup tracker, empirical checks & monthly waves**

<p>
  <a href="https://oci.ac88679.gv.uy/"><strong>🌐 Live Site ↗</strong></a> ·
  <a href="./README.md">简体中文</a> ·
  <a href="./README.en.md"><strong>English</strong></a>
</p>

<p>
  <a href="https://oci.ac88679.gv.uy/"><img src="https://img.shields.io/badge/demo-oci.ac88679.gv.uy-15803d?style=flat-square" alt="Live Site" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-0d0d0d?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Cloudflare_Workers-Free_Tier-f38020?style=flat-square&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers Free" />
  <img src="https://img.shields.io/badge/runtime_deps-0-15803d?style=flat-square" alt="Zero Runtime Dependencies" />
  <img src="https://img.shields.io/badge/i18n-ZH_%2F_EN-52525b?style=flat-square" alt="Bilingual ZH / EN" />
  <img src="https://img.shields.io/badge/data-370%2B_cases_%2B_VM_logs-0d0d0d?style=flat-square" alt="Verified Cases" />
</p>

</div>

---

## Overview

People often call Oracle Cloud Infrastructure (OCI) Always Free signups pure luck. **NoABC** aggregates verifiable first-hand approval and `ABC` rejection reports across NodeSeek, Linux.do, V2EX, NodeLoc, LowEndTalk, and Oracle Cloud Customer Connect into a zero-database analytics dashboard running entirely on **Cloudflare Workers Free**:

- **Live Risk Pulse**: Dual-view pass rates (combining main posts and deduplicated comment follow-up tries), CUSUM signal, and monthly signup waves
- **Actionable Picks**: Auto-ranked combos, top banks, best hours, and retry cooldowns — enriched by author follow-up replies and free screenshot VLM extraction
- **Post-Signup VM Launches**: Tracks real community reports on launching Always Free ARM (`A1.Flex`) and AMD (`E2.1.Micro`) instances by region and Free vs. PAYG tier
- **Fact vs. Folklore**: Continuously compares all-time vs. rolling 60-day reports while collapsing statistically flat myths out of the way

---

## Highlights

- **🎯 First-Screen Recommendation Bento**: Automatically surfaces the top-performing card/network setup, top banks, UTC+8 time-of-day sparkline, and retry pacing, with a sliding segmented pill switching between **Top Setup** and **Watch Out** — click any chip to jump straight to filtered source posts.
- **🔬 Live Pattern Checks + Collapsed Myths**: Tracks 5 high-signal rules (`cooldown`, `direct IP`, `geo match`, `credit vs. debit`, `attempt count`) and 4-slot live-post timing across all-time and last-60d windows; collapses 6 debunked claims behind a single-line accordion.
- **📈 Monthly Waves × Official Oracle Events**: Links monthly pass rates to Oracle quarterly earnings and Always Free quota changes with interactive ±14-day before/after comparisons.
- **🗂️ Monthly Shards & Zero Runtime Dependencies**: Cases are stored in clean monthly shards (`data/cases/YYYY-MM.json`), auto-merged and deduplicated at build time into static JSON + precomputed `insights.json`.
- **⚡ Cloudflare Workers Free Friendly**: Static files serve directly from edge Assets (0 Worker invocations), a single `*/30` Cron Trigger handles both Telegram channel scanning and daily official event lookups, and KV writes stay under 3% of the free daily cap.
- **🌓 Studio Monochrome UI**: Built with [`transitions.dev`](https://github.com/Jakubantalik/transitions.dev) free CSS motion tokens, auto `ZH / EN` switching, Light/Dark themes, and a floating monochrome turtle-shell slap upvote widget backed by KV.

---

## Architecture

<p align="center">
  <img src="./docs/architecture-en.jpg" alt="NoABC Architecture Diagram (Cloudflare Workers Free + Gemini Agent Scheduled Tasks)" width="100%" />
</p>

- **Edge Ingestion & Free VLM Extraction (Cloudflare Workers Free + Workers AI)**: A single `*/30m` Cron Trigger runs dual-track Telegram filtering (signups + VM capacity), fetches top-20 thread comments & filtered images via Exa `/contents` after a 2h maturity delay, and uses free `@cf/google/gemma-4-26b-a4b-it` (`enable_thinking: false`, ~9 Neurons/image, ~26 Neurons/thread) to backfill author replies, read console/bank screenshots, deduplicate follow-up tries, and stage clean drafts in `INBOX_KV` (`/api/inbox?drafts=1`).
- **Automated Repo Merge & Reviews**:
  - **Automated Sync (Free Public GitHub Actions, 0 LLM)**: `.github/workflows/sync-inbox.yml` runs `scripts/ingest-drafts.mjs` every 4 hours to backfill existing posts, apply 24h user-day comment deduplication, merge VM launch logs & official events, and push after `npm run check` passes (no-op when no new drafts arrive).
  - **Weekly / Monthly Reviews (Gemini Agent)**: Reads precomputed `insights.json` (dual pass rates, monthly waves, official events, and VM launch summaries) to publish bilingual reviews into `data/reports.json`.
- **Zero-DB Build & Security Posture**: GitHub commits trigger `npm run build` to merge shards and deploy static Edge Assets (0 Worker calls). The Worker never stores a `GITHUB_TOKEN`, and `POST /api/likes` enforces same-origin `Origin` checks plus per-IP cooldown throttling.

---

## Key Empirical Findings (2025–2026 Dataset)

Derived from verifiable first-hand reports plus 18 within-user before/after paired cases (live numbers update automatically with new reports):

| Factor | Verdict | Observed Pattern |
| --- | --- | --- |
| **Retry Cooldown** | ✅ Strong signal | Waiting 1+ day after an ABC rejection (~81%) strongly beats rapid retries within 24h (~36%) |
| **Network (No Proxy)** | ✅ Strong signal | Direct IP (~82%) beats proxy/VPN (~55%); Direct IP + physical credit card reaches ~94% |
| **Geo Match** | ✅ Strong signal | Matching IP, billing address & issuer country (~81%) beats mismatched profiles (~45%) |
| **Time of Day (UTC+8)** | 🔍 Watching | Live posts during `08:00–13:59` trail (~35%) vs. `14:00–01:59` (~60%) |
| **High-Fail Cards** | ⚠️ Watch out | HSBC HK debit cards with Mainland CN addresses consistently fail card AVS verification |
| **No Clear Difference** | 🧊 Debunked | Specific minutes (`p=0.30`), month-start/end (`p=0.93`), mobile vs. broadband (`p=0.92`), card network (`p=0.86`), mandatory incognito (`p=0.18`) |

---

## Quick Start & Self-Hosting

### 1. Local Build & Validation

Requires **Node.js >= 20** (zero runtime dependencies).

```bash
git clone https://github.com/ac88679/oracle-free-tracker.git
cd oracle-free-tracker

# Merge & validate monthly shards, compute public/data/insights.json
npm run build

# Dry-run schema validation, insights computation & JS syntax checks
npm run check

# Run local Cloudflare Worker preview
npm install
npm run dev
```

### 2. Fork & Deploy on Cloudflare Workers Free

1. **Fork this repository** and create your own Cloudflare KV namespace:
   ```bash
   npx wrangler kv namespace create INBOX_KV
   ```
2. Replace `id` and `preview_id` under `[[kv_namespaces]]` in [`wrangler.toml`](./wrangler.toml) with your own namespace ID (optionally rename `name`).
3. Connect your forked repo in **Cloudflare Dashboard → Workers & Pages → Create**:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
4. *(Optional)* Add an encrypted Worker Secret named `EXA_API_KEY` to enable the daily 06:00 UTC official Oracle event fetcher.

---

## API Reference

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/health` | `GET` | Service version, KV binding, and secret configuration status |
| `/api/cases` | `GET` | Full merged & deduplicated case list served from built Assets |
| `/api/cases?ids=1&days=60` | `GET` | Compact dedup index (`id`, `source_url`, `posted_at`, `sample_tier`, `completeness`) |
| `/api/provisions` | `GET` | Post-signup VM launch & capacity reports (`?ids=1&days=N` supported) |
| `/api/inbox?pending=1&drafts=1` | `GET` | Read-only candidates, events, and Gemma 4 structured drafts tagged with `ingested` |
| `/api/likes` | `GET / POST` | Read or increment the turtle-shell slap counter (`POST` requires same-origin + cooldown) |

---

## Documentation & License

- Schema & statistical definitions: [`docs/DATA_SCHEMA.md`](./docs/DATA_SCHEMA.md)
- Architecture & V2.2 design notes: [`docs/DESIGN_V2.md`](./docs/DESIGN_V2.md)
- Motion & UI credits: Free CSS transition tokens and patterns from [`Jakubantalik/transitions.dev`](https://github.com/Jakubantalik/transitions.dev)
- License: Released under the [**MIT License**](./LICENSE). All records link back to public community posts and are provided for informational reference only.
