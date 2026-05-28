import { BRIDGE_CONFIG, DECISION_CARD, PAYLOAD_TEMPLATES } from "../fixtures";
import { MockSkyyflowVault, parseBridgeConfig, transform } from "../vendor";
import type { SyncLog } from "../vendor";

/**
 * Generates a handful of seed SyncLogs so the dashboard has content the moment
 * the user lands. Runs every payload template through the real bridge transform
 * pipeline against the real MockSkyyflowVault — no fake placeholder data.
 */
export async function seedLogs(): Promise<{ vault: MockSkyyflowVault; logs: SyncLog[] }> {
  const vault = new MockSkyyflowVault("kg-klaviyo-vault-2026-q2");
  const bridge = parseBridgeConfig(BRIDGE_CONFIG);
  const logs: SyncLog[] = [];
  // Backdate the seeds across the last ~30 minutes so the chart looks real.
  const now = Date.now();
  const offsets = [22 * 60_000, 14 * 60_000, 7 * 60_000];
  for (let i = 0; i < PAYLOAD_TEMPLATES.length; i += 1) {
    const tmpl = PAYLOAD_TEMPLATES[i];
    const stamp = new Date(now - offsets[i]).toISOString();
    const log = await transform(tmpl.payload, bridge, DECISION_CARD, vault, {
      eventName: tmpl.eventName,
      now: () => stamp,
    });
    logs.push(log);
  }
  return { vault, logs: logs.reverse() };
}
