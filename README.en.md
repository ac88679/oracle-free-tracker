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
  <img src="https://img.shields.io/badge/data-420%2B_cases_%2B_125%2B_VM_logs-0d0d0d?style=flat-square" alt="Verified Cases" />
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

- **🎯 First-Screen Recommendation Bento**: Automatically surfaces the top-performing card/network setup, top banks, UTC+8 time-of-day sparkline, and retry pacing, with a sliding segmented pill switching between **Top Setup** and **Watch Out** — plus 6 statistically flat myths tucked behind a single-line accordion.
- **💬 Reply Bias Correction + Free Screenshot VLM**: After a 2-hour delay, the Worker fetches top-20 thread comments and filtered images via Exa `/contents` and runs free Cloudflare Workers AI (`gemma-4-26b-a4b-it`, non-thinking mode) to backfill OP replies, read console/bank screenshots, and compute realistic dual pass rates with 24h user-day deduplication.
- **🖥️ Post-Signup VM Launch View (`Instances`)**: Tracks 125+ real ARM (`A1.Flex`) and AMD (`E2.1.Micro`) provisioning reports with a Free vs. PAYG comparison bar, 2-column active region cards, and clickable low-sample region chips linked directly from Overview.
- **📈 Monthly Waves × Official Oracle Events**: Links monthly pass rates to Oracle earnings and Always Free policy changes, paired with balanced two-column bilingual reviews.
- **⚡ 100% Free-Tier Automation**: Single `*/30` Cloudflare Workers Free Cron + KV + 10k free daily Workers AI Neurons handle ingestion & enrichment; free Public GitHub Actions (`sync-inbox.yml`) syncs verified drafts every 4 hours with zero LLM usage; external Gemini runs only weekly/monthly for editorial reviews.
- **🌓 Studio Monochrome UI**: Built with [`transitions.dev`](https://github.com/Jakubantalik/transitions.dev) free CSS motion tokens, auto `ZH / EN` switching, Light/Dark themes, and a floating monochrome turtle-shell slap upvote widget backed by KV.

---

## Architecture

<p align="center">
  <img src="./docs/architecture-en.jpg" alt="NoABC V2.3 Architecture Diagram (Cloudflare Workers Free + Workers AI + GitHub Actions)" width="100%" />
</p>

- **Edge Ingestion & Free VLM Extraction (Cloudflare Workers Free + Workers AI)**: A single `*/30m` Cron Trigger runs dual-track Telegram filtering (signups + VM capacity, excluding account-trading, benchmark archives & ban/ops noise) plus twice-daily (02:00 & 14:00 UTC) Exa lookups across Linux.do, NodeSeek, V2EX, NodeLoc, Reddit `r/oraclecloud`, LowEndTalk, and daily (02:00 UTC) Oracle official news. After a 2h maturity delay, Exa `/contents` + free `@cf/google/gemma-4-26b-a4b-it` (`enable_thinking: false`, ~9 Neurons/image, ~26 Neurons/thread) backfill author replies, read screenshots, deduplicate follow-up tries, and stage drafts in `INBOX_KV` (`/api/inbox?drafts=1`).
- **Automated Repo Merge & Reviews**:
  - **Automated Sync (Edge `/api/pending-drafts` + Lightweight Scheduled GitHub Sync, 0 LLM extraction)**: The Worker pre-filters, deduplicates, and groups uningested drafts by daily shard at `/api/pending-drafts`; a lightweight scheduled task checks it every 2 hours (06:15–22:15 UTC+8) and commits only tiny daily JSON shards (`data/cases/YYYY-MM-DD.json`, `data/provisions/YYYY-MM-DD.json`) to `main` via GitHub API, triggering Cloudflare Workers Builds validation & deploy.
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
| **Post-Signup VM Launches** | 🖥️ Sharp gap | Across 125+ capacity logs, Free Tier launches succeed ~21% vs. ~72% on PAYG (stays $0 within Always Free limits); Tokyo, Osaka & San Jose are mostly out of Free capacity |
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
4. *(Recommended)* Add an encrypted Worker Secret named `EXA_API_KEY` to enable delayed thread/screenshot enrichment (paired with the built-in free `[ai] binding = "AI"` in `wrangler.toml`) plus twice-daily (02:00 & 14:00 UTC) community fallback and daily official Oracle event fetching.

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
- Architecture & V2.3 design notes: [`docs/DESIGN_V2.md`](./docs/DESIGN_V2.md)
- Motion & UI credits: Free CSS transition tokens and patterns from [`Jakubantalik/transitions.dev`](https://github.com/Jakubantalik/transitions.dev)
- License: Released under the [**MIT License**](./LICENSE). All records link back to public community posts and are provided for informational reference only.
