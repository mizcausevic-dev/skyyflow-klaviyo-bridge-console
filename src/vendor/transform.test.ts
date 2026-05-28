import { describe, expect, it } from "vitest";

import { BRIDGE_CONFIG, DECISION_CARD, PAYLOAD_TEMPLATES } from "../fixtures";
import { MockSkyyflowVault, parseBridgeConfig, transform } from ".";

describe("vendored bridge engine", () => {
  it("emits a Klaviyo-ready payload with token + masked + passthrough fields", async () => {
    const bridge = parseBridgeConfig(BRIDGE_CONFIG);
    const vault = new MockSkyyflowVault("test-vault");
    const tmpl = PAYLOAD_TEMPLATES[0];
    const log = await transform(tmpl.payload, bridge, DECISION_CARD, vault, {
      eventName: tmpl.eventName,
    });
    expect(log.status).toBe("success");
    expect(log.klaviyoPayload["$email"]).toMatch(/^skyy_/);
    expect(log.klaviyoPayload["$first_name"]).toContain("•");
    expect(log.klaviyoPayload["TotalSpent"]).toBe(1250);
    expect(log.protectedPercent).toBeGreaterThan(0);
  });

  it("flags unauthorized tokenization with partial status", async () => {
    const bridge = parseBridgeConfig({
      fields: [
        { rawField: "ssn", klaviyoField: "$ssn", protection: "tokenized" },
        { rawField: "email", klaviyoField: "$email", protection: "tokenized" },
      ],
    });
    const vault = new MockSkyyflowVault();
    const log = await transform(
      { ssn: "123-45-6789", email: "ava@example.test" },
      bridge,
      DECISION_CARD,
      vault,
      { eventName: "Test" }
    );
    expect(log.status).toBe("partial");
    expect(log.fieldTransforms.find((t) => t.rawField === "ssn")?.outcome).toBe(
      "unauthorized-tokenization"
    );
  });
});
