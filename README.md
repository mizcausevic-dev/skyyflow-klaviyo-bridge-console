# Skyyflow → Klaviyo Bridge Console

> **Operator console** for the [kg-skyyflow-klaviyo-bridge](https://github.com/mizcausevic-dev/kg-skyyflow-klaviyo-bridge) pipeline. Dashboard · live webhook simulator · field mapper · sync log stream.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Engine: kg-skyyflow-klaviyo-bridge v0.2](https://img.shields.io/badge/engine-bridge%20v0.2-7ef0c6)](https://github.com/mizcausevic-dev/kg-skyyflow-klaviyo-bridge/releases/tag/v0.2.0)

## What this is

A React + TypeScript companion surface for the `kg-skyyflow-klaviyo-bridge` library. It runs the **real** transform pipeline against the **real** mock Skyyflow vault using Web Crypto in your browser — no live Skyyflow vault, no live Klaviyo, no Gemini SDK, no API keys.

If you want to see what an AI Procurement Decision Card v0.2 actually does at a Klaviyo ingestion seam, fire a webhook payload through the Simulator and watch the per-field outcomes scroll into the Logs tab.

## Screenshots

### Dashboard

![Dashboard — stat cards, event timeline area chart, protection-mix donut, and the active Decision Card summary panel](./screenshots/01-dashboard.png)

### Simulator (mid-flow, with results)

![Simulator — 3-stage pipeline animation plus Klaviyo-ready payload with tokens and masked fields](./screenshots/02-simulator.png)

### Mapper

![Mapper — bridge config table with per-field protection levels (tokenized / masked / none)](./screenshots/03-mapper.png)

### Logs

![Logs — every SyncLog from this session, click-to-inspect raw payload, Klaviyo payload, and per-field transform table](./screenshots/04-logs.png)

## Tabs

| Tab | What it does |
| --- | --- |
| **Dashboard** | Stat cards (events, success rate, protected %, avg latency), event timeline area chart, protection-mix donut, active Decision Card summary |
| **Simulator** | Pick a webhook payload template (Order Placed · Checkout Started · Newsletter Subscribed), edit the raw JSON freely, hit Run pipeline, watch the 3-stage animated flow (ingress → vault → klaviyo), inspect the Klaviyo-ready payload + per-field transform table |
| **Mapper** | Edit the bridge config live — toggle fields active, swap protection levels (none / masked / tokenized), watch the simulator pick up the changes |
| **Logs** | Stream of every `SyncLog` from this session, filterable + click-to-inspect with full raw payload, Klaviyo-ready payload, and field transforms table |

## How it's wired

```
Webhook payload (raw JSON)
        │
        ▼
  parseBridgeConfig() ── declares per-field protection
        │
        ▼
  parseDecisionCard() ── gates which fields may be vaulted
        │
        ▼
       transform()  ── kg-skyyflow-klaviyo-bridge engine
        │
        ▼
  MockSkyyflowVault (Web Crypto SHA-256 in-browser)
        │
        ▼
  Klaviyo-ready payload + SyncLog with per-field outcomes
```

The console **vendors** the bridge library's pure modules (`mapping`, `mask`, `transform`, `decision-card`) and ships a browser-equivalent `MockSkyyflowVault` that uses `crypto.subtle` instead of `node:crypto`. See `src/vendor/`. Keep in sync with the upstream lib on `kg-skyyflow-klaviyo-bridge` v0.2 releases.

## Getting started

```bash
npm install
npm run dev          # vite dev server on http://localhost:5173
npm run build
npm test
```

## Live demo flow

1. Land on **Dashboard** — three seeded webhook events from the bundled fixture templates are already pipelined; stat cards and charts populated.
2. Open **Simulator** — pick a template, edit the payload, click **Run pipeline**.
3. Pipeline animates: ingress → vault → klaviyo. SyncLog appears with per-field outcomes.
4. Switch to **Mapper**, flip `email` from `tokenized` to `masked`, return to Simulator and re-run. The masked email now flows through instead of a `skyy_<hex>` token.
5. Open **Logs** — every run is recorded; click to inspect raw payload, vault output, and the transform table.

## Stack

- React 19 + TypeScript
- Vite 6
- recharts (event timeline + protection-mix donut)
- motion (3-stage pipeline animation)
- lucide-react (icons)
- vitest + jsdom (smoke tests)

## Related

- [kg-skyyflow-klaviyo-bridge](https://github.com/mizcausevic-dev/kg-skyyflow-klaviyo-bridge) — TypeScript library + CLI (the engine)
- [ai-procurement-decision-spec](https://github.com/mizcausevic-dev/ai-procurement-decision-spec) — Decision Card v0.2 JSON Schema
- [rag-sentinel](https://github.com/mizcausevic-dev/rag-sentinel) — tokenize-before-index for RAG (same vault contract)
- [deal-desk-workspace](https://github.com/mizcausevic-dev/deal-desk-workspace) — RBAC-aware reveal for deal desk (same vault contract)

## License

[MIT](./LICENSE). Engine library is AGPL-3.0-or-later.
