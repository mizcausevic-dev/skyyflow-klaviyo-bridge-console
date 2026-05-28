import { Activity, Eye, Hash, Lock, ShieldCheck, Timer, TrendingUp, Zap } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { StatCard } from "../components/StatCard";
import { useConsole } from "../state/store";
import type { SyncLog } from "../vendor";

function buildProtectionMix(logs: SyncLog[]) {
  const tally: Record<"tokenized" | "masked" | "none" | "rejected", number> = {
    tokenized: 0,
    masked: 0,
    none: 0,
    rejected: 0,
  };
  for (const log of logs) {
    for (const t of log.fieldTransforms) {
      if (t.outcome === "tokenized") tally.tokenized += 1;
      else if (t.outcome === "masked") tally.masked += 1;
      else if (t.outcome === "passed-through") tally.none += 1;
      else if (t.outcome === "unauthorized-tokenization") tally.rejected += 1;
    }
  }
  return [
    { name: "Tokenized", value: tally.tokenized, color: "#7ef0c6" },
    { name: "Masked", value: tally.masked, color: "#f3d68e" },
    { name: "Passthrough", value: tally.none, color: "#9ab3a8" },
    { name: "Rejected", value: tally.rejected, color: "#ffa798" },
  ].filter((slice) => slice.value > 0);
}

function buildTimeline(logs: SyncLog[]) {
  // Roll up into ~5-min buckets, sorted oldest → newest.
  const sorted = [...logs].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
  return sorted.map((log) => ({
    when: new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    protected: log.protectedFields,
    delivered: log.totalFields,
  }));
}

export function DashboardTab() {
  const { logs, decisionCard } = useConsole();
  const totalEvents = logs.length;
  const totalFieldsDelivered = logs.reduce(
    (sum, log) => sum + log.fieldTransforms.filter((t) => t.outcome !== "field-missing-on-payload" && t.outcome !== "unauthorized-tokenization").length,
    0
  );
  const totalProtected = logs.reduce(
    (sum, log) =>
      sum + log.fieldTransforms.filter((t) => t.outcome === "tokenized" || t.outcome === "masked").length,
    0
  );
  const overallProtectedPercent =
    totalFieldsDelivered === 0 ? 0 : Math.round((totalProtected / totalFieldsDelivered) * 100);
  const successRate =
    totalEvents === 0
      ? 0
      : Math.round((logs.filter((l) => l.status === "success").length / totalEvents) * 100);
  const avgLatency =
    totalEvents === 0
      ? 0
      : Math.round(logs.reduce((sum, log) => sum + log.durationMs, 0) / totalEvents);
  const cardSummary = (decisionCard as { decision_summary?: string })?.decision_summary;
  const cardId = (decisionCard as { decision_id?: string })?.decision_id;

  const mix = buildProtectionMix(logs);
  const timeline = buildTimeline(logs);

  return (
    <section className="tab-shell">
      <div className="tab-intro">
        <p className="eyebrow">Dashboard</p>
        <h2>Every webhook event, every field decision, on the record.</h2>
        <p className="tab-intro__copy">
          The bridge sits between your e-commerce webhook source and your Klaviyo profile API. Every
          field passes through the Decision Card contract and the Skyyflow vault — operators see the
          full posture at a glance.
        </p>
      </div>

      <div className="stat-grid">
        <StatCard
          label="Webhook events"
          value={totalEvents}
          context="Pipelined through the bridge this session"
          tone="info"
          icon={<Activity size={14} strokeWidth={1.8} />}
        />
        <StatCard
          label="Success rate"
          value={`${successRate}%`}
          context="Status: success vs partial vs rejected"
          tone={successRate >= 80 ? "healthy" : successRate >= 50 ? "watch" : "critical"}
          icon={<TrendingUp size={14} strokeWidth={1.8} />}
        />
        <StatCard
          label="Protected fields"
          value={`${overallProtectedPercent}%`}
          context={`${totalProtected} tokenized + masked across ${totalFieldsDelivered} delivered`}
          tone={overallProtectedPercent >= 50 ? "healthy" : "watch"}
          icon={<ShieldCheck size={14} strokeWidth={1.8} />}
        />
        <StatCard
          label="Avg pipeline latency"
          value={`${avgLatency}ms`}
          context="Webhook ingress → Klaviyo-ready payload"
          tone="info"
          icon={<Timer size={14} strokeWidth={1.8} />}
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <header className="panel__head">
            <div>
              <p className="eyebrow">Event timeline</p>
              <h3>Fields delivered vs fields protected</h3>
            </div>
            <Zap size={16} strokeWidth={1.6} className="panel__icon" />
          </header>
          <div className="chart-wrap">
            {timeline.length === 0 ? (
              <p className="panel-empty">No events yet — open the Simulator tab to fire one.</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={timeline} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="grad-delivered" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="grad-protected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7ef0c6" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="#7ef0c6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="when" stroke="#7e9a8c" fontSize={11} />
                  <YAxis stroke="#7e9a8c" fontSize={11} width={28} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(8, 14, 16, 0.95)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#bfd6ca" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="delivered"
                    stroke="#3b82f6"
                    strokeWidth={1.6}
                    fill="url(#grad-delivered)"
                    name="Delivered"
                  />
                  <Area
                    type="monotone"
                    dataKey="protected"
                    stroke="#7ef0c6"
                    strokeWidth={1.6}
                    fill="url(#grad-protected)"
                    name="Protected"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="panel">
          <header className="panel__head">
            <div>
              <p className="eyebrow">Protection mix</p>
              <h3>How fields were handled at the seam</h3>
            </div>
            <Lock size={16} strokeWidth={1.6} className="panel__icon" />
          </header>
          <div className="chart-wrap chart-wrap--centered">
            {mix.length === 0 ? (
              <p className="panel-empty">No fields handled yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={mix}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={2}
                    stroke="rgba(8, 14, 16, 0.9)"
                  >
                    {mix.map((slice) => (
                      <Cell key={slice.name} fill={slice.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "rgba(8, 14, 16, 0.95)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <ul className="legend">
            {mix.map((slice) => (
              <li key={slice.name} className="legend__row">
                <span className="legend__dot" style={{ background: slice.color }} />
                <span className="legend__label">{slice.name}</span>
                <span className="legend__value">{slice.value}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel panel--decision">
          <header className="panel__head">
            <div>
              <p className="eyebrow">Active Decision Card</p>
              <h3>
                <span className="mono">{cardId ?? "—"}</span>
              </h3>
            </div>
            <ShieldCheck size={16} strokeWidth={1.6} className="panel__icon panel__icon--accent" />
          </header>
          <p className="decision-summary">{cardSummary}</p>
          <div className="decision-meta">
            <div className="decision-meta__cell">
              <span className="meta-label">
                <Lock size={12} strokeWidth={1.8} /> Fields authorized
              </span>
              <p>email · phone_number · first_name · last_name · phone</p>
            </div>
            <div className="decision-meta__cell">
              <span className="meta-label">
                <Eye size={12} strokeWidth={1.8} /> Reveal roles
              </span>
              <p>growth-ops-lead · compliance-officer</p>
            </div>
            <div className="decision-meta__cell">
              <span className="meta-label">
                <Hash size={12} strokeWidth={1.8} /> Vault target
              </span>
              <p className="mono">kg-klaviyo-vault-2026-q2</p>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
