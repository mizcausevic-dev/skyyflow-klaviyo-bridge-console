import { Cog, ToggleLeft, ToggleRight } from "lucide-react";

import { ProtectionBadge } from "../components/ProtectionBadge";
import { useConsole } from "../state/store";
import type { MappingField, ProtectionLevel } from "../vendor";

const PROTECTION_OPTIONS: ProtectionLevel[] = ["tokenized", "masked", "none"];

export function MapperTab() {
  const { bridgeConfig, setBridgeConfig } = useConsole();

  function updateField(idx: number, patch: Partial<MappingField>) {
    const next = bridgeConfig.fields.map((f, i) => (i === idx ? { ...f, ...patch } : f));
    setBridgeConfig({ fields: next });
  }

  function toggleActive(idx: number) {
    const f = bridgeConfig.fields[idx];
    updateField(idx, { active: f.active === false ? true : false });
  }

  return (
    <section className="tab-shell">
      <div className="tab-intro">
        <p className="eyebrow">Field mapper</p>
        <h2>Raw webhook fields, Klaviyo targets, protection per row.</h2>
        <p className="tab-intro__copy">
          The bridge config is the operator's lever. The Decision Card still gates whether a field
          may be tokenized — set a row to <code>tokenized</code> for a field the Card does not
          authorize, and the simulator will reject it with <code>unauthorized-tokenization</code>.
        </p>
      </div>

      <section className="panel mapper-panel">
        <header className="panel__head">
          <div>
            <p className="eyebrow">Bridge config</p>
            <h3>{bridgeConfig.fields.length} field mappings</h3>
          </div>
          <Cog size={16} strokeWidth={1.6} className="panel__icon" />
        </header>
        <div className="mapper-table-wrapper">
          <table className="mapper-table">
            <thead>
              <tr>
                <th>Active</th>
                <th>Raw field</th>
                <th>Klaviyo field</th>
                <th>Data type</th>
                <th>Protection</th>
              </tr>
            </thead>
            <tbody>
              {bridgeConfig.fields.map((field, idx) => {
                const isActive = field.active !== false;
                return (
                  <tr key={field.rawField} className={!isActive ? "is-inactive" : ""}>
                    <td>
                      <button
                        type="button"
                        className={`active-toggle ${isActive ? "is-on" : ""}`}
                        onClick={() => toggleActive(idx)}
                        aria-label={isActive ? "Disable field" : "Enable field"}
                      >
                        {isActive ? (
                          <ToggleRight size={20} strokeWidth={1.6} />
                        ) : (
                          <ToggleLeft size={20} strokeWidth={1.6} />
                        )}
                      </button>
                    </td>
                    <td>
                      <span className="mono">{field.rawField}</span>
                    </td>
                    <td>
                      <span className="mono accent">{field.klaviyoField}</span>
                    </td>
                    <td>{field.dataType ?? "string"}</td>
                    <td>
                      <div className="protection-cell">
                        <ProtectionBadge level={field.protection} />
                        <select
                          value={field.protection}
                          onChange={(e) => updateField(idx, { protection: e.target.value as ProtectionLevel })}
                          aria-label={`Protection level for ${field.rawField}`}
                        >
                          {PROTECTION_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
