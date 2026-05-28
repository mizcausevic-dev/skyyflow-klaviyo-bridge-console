import { Activity, FlaskConical, LayoutDashboard, Network, ShieldCheck } from "lucide-react";

import { useConsole, type Tab } from "../state/store";

const TABS: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "simulator", label: "Simulator", icon: FlaskConical },
  { id: "mapper", label: "Mapper", icon: Network },
  { id: "logs", label: "Logs", icon: Activity },
];

export function Header() {
  const { activeTab, setTab } = useConsole();
  return (
    <header className="console-header">
      <div className="console-header__brand">
        <div className="brand-mark" aria-hidden>
          <ShieldCheck size={20} strokeWidth={1.6} />
        </div>
        <div className="brand-text">
          <p className="brand-eyebrow">Skyyflow → Klaviyo</p>
          <h1 className="brand-title">Bridge Console</h1>
        </div>
      </div>
      <nav className="console-nav" aria-label="Console sections">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className={`nav-chip ${isActive ? "nav-chip--active" : ""}`}
              onClick={() => setTab(t.id)}
              aria-pressed={isActive}
            >
              <Icon size={14} strokeWidth={1.6} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="console-header__meta">
        <span className="meta-pill">
          <span className="meta-pill__dot" aria-hidden />
          Bridge active
        </span>
        <span className="meta-pill meta-pill--muted">v0.1 demo</span>
      </div>
    </header>
  );
}
