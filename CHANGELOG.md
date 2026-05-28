# Changelog

All notable changes to this project are documented here.

## [0.1.0] - 2026-05-28

### Shipped
- Initial public release — operator console for the `kg-skyyflow-klaviyo-bridge` v0.2 engine.
- **Dashboard** with stat cards (events, success rate, protected %, avg latency), recharts area timeline, recharts donut for protection mix, and an active Decision Card summary panel.
- **Simulator** with three payload templates (Order Placed · Checkout Started · Newsletter Subscribed), editable raw JSON payload, three-stage animated pipeline (ingress → vault → klaviyo) using `motion`, and a per-field transform table on success.
- **Mapper** for live editing of the bridge config — toggle fields active, swap protection levels (none / masked / tokenized) and see them flow through the simulator immediately.
- **Logs** stream with filter + click-to-inspect (raw payload, Klaviyo-ready payload, transform table).
- Browser-safe `MockSkyyflowVault` using Web Crypto SHA-256 (`crypto.subtle`) instead of `node:crypto`.
- Vendored bridge engine modules from `kg-skyyflow-klaviyo-bridge` v0.2.0 (`mapping`, `mask`, `transform`, `decision-card`) so the console is fully self-contained.
- Dark theme matching the deal-desk-workspace operator surface; same emerald + slate palette + JetBrains Mono / Inter / Georgia font stack.
- vitest smoke test covering the vendored engine.

### Why this mattered
- The bridge library produces a rich `SyncLog` model; without a visual surface that model is invisible to anyone who doesn't run the CLI.
- A live in-browser demo is what makes the Decision Card v0.2 + per-field protection pattern legible to growth-ops, legal, and revenue leaders who don't read TypeScript.
