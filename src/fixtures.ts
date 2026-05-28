// Bundled demo data for the live console. Mirrors fixtures from
// kg-skyyflow-klaviyo-bridge so the console runs entirely offline.

export const BRIDGE_CONFIG = {
  fields: [
    { rawField: "email", klaviyoField: "$email", protection: "tokenized", dataType: "string" },
    { rawField: "firstName", klaviyoField: "$first_name", protection: "masked", dataType: "string" },
    { rawField: "lastName", klaviyoField: "$last_name", protection: "masked", dataType: "string" },
    { rawField: "phone", klaviyoField: "$phone_number", protection: "tokenized", dataType: "string" },
    { rawField: "totalSpent", klaviyoField: "TotalSpent", protection: "none", dataType: "number" },
    { rawField: "orderCount", klaviyoField: "OrderCount", protection: "none", dataType: "number" },
    { rawField: "vipStatus", klaviyoField: "VIP_Member", protection: "none", dataType: "boolean" },
  ],
};

export const DECISION_CARD = {
  decision_card_version: "0.2",
  decision_id: "kg-klaviyo-2026-Q2-001",
  decision_summary:
    "Authorize Skyyflow as the field-level vault for Klaviyo lifecycle marketing PII. Reveal limited to Growth Ops Lead and Compliance Officer during active campaign review.",
  data_vault_targets: [
    {
      vendor: "skyyflow",
      vault_id: "kg-klaviyo-vault-2026-q2",
      vault_url: "https://kg-klaviyo.vault.skyyflowapis.example",
      fields_authorized: ["email", "phone_number", "first_name", "last_name", "phone"],
      reveal_roles: ["growth-ops-lead", "compliance-officer"],
      reveal_audit_uri: "https://kineticgain.com/.well-known/klaviyo-reveal-audit",
    },
  ],
};

export interface PayloadTemplate {
  key: string;
  eventName: string;
  description: string;
  payload: Record<string, unknown>;
}

export const PAYLOAD_TEMPLATES: PayloadTemplate[] = [
  {
    key: "order_placed",
    eventName: "Order Placed",
    description: "High-value customer · paid · phone on file",
    payload: {
      email: "ava.lin@example.test",
      firstName: "Ava",
      lastName: "Lin",
      phone: "+1 415 555 0148",
      totalSpent: "1250.00",
      orderCount: 4,
      vipStatus: true,
    },
  },
  {
    key: "checkout_started",
    eventName: "Checkout Started",
    description: "Mid-funnel · non-VIP · zero spend so far",
    payload: {
      email: "marcus.diallo@example.test",
      firstName: "Marcus",
      lastName: "Diallo",
      phone: "+1 617 555 0233",
      totalSpent: "0.00",
      orderCount: 0,
      vipStatus: false,
    },
  },
  {
    key: "new_subscriber",
    eventName: "Newsletter Subscribed",
    description: "Top-of-funnel · no phone · no spend",
    payload: {
      email: "rosa.okonkwo@example.test",
      firstName: "Rosa",
      lastName: "Okonkwo",
      totalSpent: "0",
      orderCount: 0,
    },
  },
];
