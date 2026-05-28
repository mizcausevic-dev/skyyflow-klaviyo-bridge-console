import { createContext, useContext } from "react";

import type { BridgeConfig, SyncLog } from "../vendor";

export type Tab = "dashboard" | "simulator" | "mapper" | "logs";

export interface ConsoleState {
  bridgeConfig: BridgeConfig;
  decisionCard: unknown;
  logs: SyncLog[];
  activeTab: Tab;
}

export interface ConsoleActions {
  setTab(tab: Tab): void;
  pushLog(log: SyncLog): void;
  setBridgeConfig(next: BridgeConfig): void;
  clearLogs(): void;
}

export interface ConsoleStore extends ConsoleState, ConsoleActions {}

export const ConsoleStoreContext = createContext<ConsoleStore | null>(null);

export function useConsole(): ConsoleStore {
  const ctx = useContext(ConsoleStoreContext);
  if (!ctx) throw new Error("useConsole must be used within ConsoleStoreProvider");
  return ctx;
}
