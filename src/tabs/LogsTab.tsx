import { useState } from "react";
import { Search, Trash2 } from "lucide-react";

import { JsonBlock } from "../components/JsonBlock";
import { useConsole } from "../state/store";
import type { SyncLog } from "../vendor";

export function LogsTab() {
  const { logs, clearLogs } = useConsole();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = logs.filter((log) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      log.eventName.toLowerCase().includes(q) ||
      log.id.toLowerCase().includes(q) ||
      log.status.includes(q)
    );
  });
  const selected: SyncLog | null = filtered.find((l) => l.id === selectedId) ?? filtered[0] ?? null;

  return (
    <section className="tab-shell">
      <div className="tab-intro">
        <p className="eyebrow">Sync log stream</p>
        <h2>Every transform, every per-field outcome.</h2>
        <p className="tab-intro__copy">
          The same SyncLog shape kg-skyyflow-klaviyo-bridge emits from the CLI is rendered here.
          Click any row to inspect the full transform record.
        </p>
      </div>

      <div className="logs-grid">
        <section className="panel logs-list-panel">
          <header className="panel__head">
            <div className="logs-search">
              <Search size={14} strokeWidth={1.8} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by event, id, status…"
                aria-label="Filter logs"
              />
            </div>
            <button type="button" className="ghost-button" onClick={clearLogs}>
              <Trash2 size={13} strokeWidth={1.8} />
              Clear
            </button>
          </header>
          {filtered.length === 0 ? (
            <p className="panel-empty">No logs match. Run a payload in the Simulator tab.</p>
          ) : (
            <ul className="logs-list">
              {filtered.map((log) => {
                const isActive = selected?.id === log.id;
                return (
                  <li key={log.id}>
                    <button
                      type="button"
                      className={`log-row ${isActive ? "is-active" : ""}`}
                      onClick={() => setSelectedId(log.id)}
                    >
                      <div className="log-row__top">
                        <span className={`status-dot status-dot--${log.status}`} aria-hidden />
                        <span className="log-row__event">{log.eventName}</span>
                        <span className="log-row__time">
                          {new Date(log.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="log-row__bottom">
                        <span>{log.status}</span>
                        <span className="muted">·</span>
                        <span>
                          {log.protectedFields}/{log.totalFields} protected
                        </span>
                        <span className="muted">·</span>
                        <span>{log.durationMs}ms</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="panel logs-detail-panel">
          {selected ? (
            <>
              <header className="panel__head">
                <div>
                  <p className="eyebrow">Sync log</p>
                  <h3 className="mono">{selected.id}</h3>
                </div>
                <span className={`status-pill status-pill--${selected.status}`}>{selected.status}</span>
              </header>
              <div className="logs-detail-meta">
                <span>
                  <span className="muted">event</span> {selected.eventName}
                </span>
                <span>
                  <span className="muted">duration</span> {selected.durationMs}ms
                </span>
                <span>
                  <span className="muted">protected</span> {selected.protectedFields}/{selected.totalFields}
                  <span className="muted"> ({selected.protectedPercent}%)</span>
                </span>
              </div>
              <JsonBlock value={selected.rawPayload} label="Raw payload" />
              <JsonBlock value={selected.klaviyoPayload} label="Klaviyo-ready payload" />
              <details open className="transform-details">
                <summary>Field transforms ({selected.fieldTransforms.length})</summary>
                <table className="transform-table">
                  <thead>
                    <tr>
                      <th>Raw → Klaviyo</th>
                      <th>Protection</th>
                      <th>Outcome</th>
                      <th>Final</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.fieldTransforms.map((t) => (
                      <tr key={t.rawField}>
                        <td>
                          <span className="mono">{t.rawField}</span>
                          <span className="muted"> → </span>
                          <span className="mono">{t.klaviyoField}</span>
                        </td>
                        <td>{t.protection}</td>
                        <td>{t.outcome}</td>
                        <td className="mono">
                          {t.finalValue === null ? "—" : String(t.finalValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          ) : (
            <p className="panel-empty">Select a log to inspect.</p>
          )}
        </section>
      </div>
    </section>
  );
}
