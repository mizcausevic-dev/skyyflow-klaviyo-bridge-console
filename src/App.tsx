import { useEffect, useMemo, useState } from "react";

import { Header } from "./components/Header";
import { BRIDGE_CONFIG, DECISION_CARD } from "./fixtures";
import { seedLogs } from "./state/seed";
import { ConsoleStoreContext, type ConsoleStore, type Tab } from "./state/store";
import { DashboardTab } from "./tabs/DashboardTab";
import { SimulatorTab } from "./tabs/SimulatorTab";
import { MapperTab } from "./tabs/MapperTab";
import { LogsTab } from "./tabs/LogsTab";
import { MockSkyyflowVault, parseBridgeConfig, type BridgeConfig, type SyncLog } from "./vendor";

function readInitialTab(): Tab {
  if (typeof window === "undefined") return "dashboard";
  const param = new URLSearchParams(window.location.search).get("tab");
  if (param === "simulator" || param === "mapper" || param === "logs") return param;
  return "dashboard";
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>(() => readInitialTab());
  const [bridgeConfig, setBridgeConfig] = useState<BridgeConfig>(() => parseBridgeConfig(BRIDGE_CONFIG));
  const [logs, setLogs] = useState<SyncLog[]>([]);
  const [vault, setVault] = useState<MockSkyyflowVault | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      const { vault: seededVault, logs: seededLogs } = await seedLogs();
      if (cancelled) return;
      setVault(seededVault);
      setLogs(seededLogs);
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const store = useMemo<ConsoleStore>(
    () => ({
      activeTab,
      bridgeConfig,
      decisionCard: DECISION_CARD,
      logs,
      setTab: setActiveTab,
      pushLog: (log) => setLogs((prev) => [log, ...prev].slice(0, 100)),
      setBridgeConfig,
      clearLogs: () => setLogs([]),
    }),
    [activeTab, bridgeConfig, logs]
  );

  return (
    <ConsoleStoreContext.Provider value={store}>
      <div className="console-shell">
        <Header />
        <main className="console-main">
          {activeTab === "dashboard" && <DashboardTab />}
          {activeTab === "simulator" && vault && <SimulatorTab vault={vault} />}
          {activeTab === "simulator" && !vault && (
            <div className="tab-shell">
              <p className="panel-empty">Bootstrapping vault…</p>
            </div>
          )}
          {activeTab === "mapper" && <MapperTab />}
          {activeTab === "logs" && <LogsTab />}
        </main>
        <footer className="console-footer">
          <span>
            Engine: <a href="https://github.com/mizcausevic-dev/kg-skyyflow-klaviyo-bridge">kg-skyyflow-klaviyo-bridge v0.2</a>
          </span>
          <span className="muted">Local-only · no live Klaviyo or vault traffic · MockSkyyflowVault in-memory</span>
        </footer>
      </div>
    </ConsoleStoreContext.Provider>
  );
}

export default App;
