// Vendored from kg-skyyflow-klaviyo-bridge v0.2.0
// Source: https://github.com/mizcausevic-dev/kg-skyyflow-klaviyo-bridge
// License: AGPL-3.0-or-later

export interface TokenizeRequest {
  field: string;
  value: string;
}

export interface TokenizeResponse {
  field: string;
  token: string;
}

export interface DetokenizeRequest {
  field: string;
  token: string;
}

export type Disposition = "revealed" | "denied-not-authorized" | "denied-no-such-token";

export interface DetokenizeResponse {
  field: string;
  token: string;
  value: string | null;
  disposition: Disposition;
}

export interface SkyyflowVault {
  readonly vendor: string;
  readonly vaultId: string;
  tokenize(requests: TokenizeRequest[]): Promise<TokenizeResponse[]>;
  detokenize(
    requests: DetokenizeRequest[],
    options: { callerRoles: readonly string[]; revealRoles: readonly string[] }
  ): Promise<DetokenizeResponse[]>;
}
