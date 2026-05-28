import { useEffect, useRef, useState } from "react";
import { ArrowRight, Play, RefreshCcw } from "lucide-react";

import { JsonBlock } from "../components/JsonBlock";
import { PipelineFlow, type PipelinePhase } from "../components/PipelineFlow";
import { PAYLOAD_TEMPLATES } from "../fixtures";
import { useConsole } from "../state/store";
import { transform, type SyncLog } from "../vendor";

interface SimulatorTabProps {
  vault: import("../vendor").SkyyflowVault;
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function SimulatorTab({ vault }: SimulatorTabProps) {
  const { bridgeConfig, decisionCard, pushLog } = useConsole();
  const [selectedKey, setSelectedKey] = useState<string>(PAYLOAD_TEMPLATES[0].key);
  const [payloadText, setPayloadText] = useState<string>(
    JSON.stringify(PAYLOAD_TEMPLATES[0].payload, null, 2)
  );
  const [eventName, setEventName] = useState<string>(PAYLOAD_TEMPLATES[0].eventName);
  const [phase, setPhase] = useState<PipelinePhase>("idle");
  const [isRunning, setIsRunning] = useState(false);
  const [lastLog, setLastLog] = useState<SyncLog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const autoRanRef = useRef(false);

  useEffect(() => {
    if (autoRanRef.current) return;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("run") !== "1") return;
    autoRanRef.current = true;
    void runPipeline();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectTemplate(key: string) {
    const tmpl = PAYLOAD_TEMPLATES.find((t) => t.key === key);
    if (!tmpl) return;
    setSelectedKey(key);
    setPayloadText(JSON.stringify(tmpl.payload, null, 2));
    setEventName(tmpl.eventName);
    setError(null);
  }

  async function runPipeline() {
    setError(null);
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(payloadText) as Record<string, unknown>;
    } catch (err) {
      setError(`Invalid JSON: ${(err as Error).message}`);
      return;
    }
    setIsRunning(true);
    setPhase("ingest");
    await waitMs(700);
    setPhase("vault");
    const log = await transform(parsed, bridgeConfig, decisionCard, vault, { eventName });
    await waitMs(700);
    setPhase("klaviyo");
    await waitMs(900);
    setLastLog(log);
    pushLog(log);
    setIsRunning(false);
    setPhase("idle");
  }

  return (
    <section className="tab-shell">
      <div className="tab-intro">
        <p className="eyebrow">Live simulator</p>
        <h2>Watch a webhook payload move through the bridge.</h2>
        <p className="tab-intro__copy">
          Pick a payload template, edit it freely, and run the pipeline. The Decision Card v0.2
          gates which fields may be vaulted; the bridge config decides how each one is transformed.
        </p>
      </div>

      <PipelineFlow phase={phase} />

      <div className="sim-grid">
        <section className="panel sim-panel">
          <header className="panel__head">
            <div>
              <p className="eyebrow">1 · Webhook payload</p>
              <h3>{eventName}</h3>
            </div>
          </header>
          <div className="template-chips" role="tablist" aria-label="Payload templates">
            {PAYLOAD_TEMPLATES.map((tmpl) => (
              <button
                key={tmpl.key}
                type="button"
                role="tab"
                className={`template-chip ${selectedKey === tmpl.key ? "is-active" : ""}`}
                onClick={() => selectTemplate(tmpl.key)}
                aria-selected={selectedKey === tmpl.key}
              >
                <span className="template-chip__label">{tmpl.eventName}</span>
                <span className="template-chip__desc">{tmpl.description}</span>
              </button>
            ))}
          </div>
          <label className="payload-editor" htmlFor="payload-editor">
            <span className="payload-editor__label">Raw payload JSON</span>
            <textarea
              id="payload-editor"
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              spellCheck={false}
            />
          </label>
          {error && <p className="error-text">{error}</p>}
          <div className="sim-actions">
            <button
              type="button"
              className="primary-button"
              onClick={runPipeline}
              disabled={isRunning}
            >
              <Play size={14} strokeWidth={2} />
              {isRunning ? "Running…" : "Run pipeline"}
            </button>
            <button
              type="button"
              className="ghost-button"
              onClick={() => selectTemplate(selectedKey)}
              disabled={isRunning}
            >
              <RefreshCcw size={13} strokeWidth={1.6} />
              Reset payload
            </button>
          </div>
        </section>

        <section className="panel sim-panel">
          <header className="panel__head">
            <div>
              <p className="eyebrow">3 · Klaviyo-ready payload</p>
              <h3>{lastLog ? `${lastLog.eventName} · ${lastLog.status}` : "Awaiting first run"}</h3>
            </div>
          </header>
          {lastLog ? (
            <>
              <div className="result-meta">
                <span className={`status-pill status-pill--${lastLog.status}`}>{lastLog.status}</span>
                <span className="result-meta__cell">
                  <span className="muted">protected</span> {lastLog.protectedFields}/{lastLog.totalFields}
                  <span className="muted"> ({lastLog.protectedPercent}%)</span>
                </span>
                <span className="result-meta__cell">
                  <span className="muted">duration</span> {lastLog.durationMs}ms
                </span>
              </div>
              <JsonBlock value={lastLog.klaviyoPayload} label="Outbound to Klaviyo Profiles API" />
              <details className="transform-details">
                <summary>
                  Field transforms <ArrowRight size={12} strokeWidth={1.8} />
                </summary>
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
                    {lastLog.fieldTransforms.map((t) => (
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
            <p className="panel-empty">
              Hit <strong>Run pipeline</strong>. Tokens for vaulted fields appear here as
              <span className="mono"> skyy_&lt;hex16&gt;</span>; masked fields show their display-safe form.
            </p>
          )}
        </section>
      </div>
    </section>
  );
}
