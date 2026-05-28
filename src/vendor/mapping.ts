// Vendored from kg-skyyflow-klaviyo-bridge v0.2.0

export type ProtectionLevel = "none" | "masked" | "tokenized";
export type FieldDataType = "string" | "number" | "boolean";

export interface MappingField {
  rawField: string;
  klaviyoField: string;
  protection: ProtectionLevel;
  dataType?: FieldDataType;
  active?: boolean;
}

export interface BridgeConfig {
  fields: MappingField[];
}

export class InvalidBridgeConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidBridgeConfigError";
  }
}

const VALID_PROTECTION = new Set<ProtectionLevel>(["none", "masked", "tokenized"]);
const VALID_DATA_TYPE = new Set<FieldDataType>(["string", "number", "boolean"]);

function asString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new InvalidBridgeConfigError(`${field} must be a non-empty string.`);
  }
  return value;
}

export function parseBridgeConfig(raw: unknown): BridgeConfig {
  if (!raw || typeof raw !== "object") {
    throw new InvalidBridgeConfigError("Bridge config must be a JSON object.");
  }
  const doc = raw as Record<string, unknown>;
  const fields = doc.fields;
  if (!Array.isArray(fields)) {
    throw new InvalidBridgeConfigError("fields must be an array.");
  }
  const parsed: MappingField[] = fields.map((entry, index) => {
    if (!entry || typeof entry !== "object") {
      throw new InvalidBridgeConfigError(`fields[${index}] must be an object.`);
    }
    const e = entry as Record<string, unknown>;
    const protection = asString(e.protection, `fields[${index}].protection`);
    if (!VALID_PROTECTION.has(protection as ProtectionLevel)) {
      throw new InvalidBridgeConfigError(
        `fields[${index}].protection "${protection}" is not one of "none" | "masked" | "tokenized".`
      );
    }
    const out: MappingField = {
      rawField: asString(e.rawField, `fields[${index}].rawField`),
      klaviyoField: asString(e.klaviyoField, `fields[${index}].klaviyoField`),
      protection: protection as ProtectionLevel,
      active: typeof e.active === "boolean" ? e.active : true,
    };
    if (typeof e.dataType === "string") {
      if (!VALID_DATA_TYPE.has(e.dataType as FieldDataType)) {
        throw new InvalidBridgeConfigError(
          `fields[${index}].dataType "${e.dataType}" is not one of "string" | "number" | "boolean".`
        );
      }
      out.dataType = e.dataType as FieldDataType;
    }
    return out;
  });
  return { fields: parsed };
}

export function activeFields(config: BridgeConfig): MappingField[] {
  return config.fields.filter((f) => f.active !== false);
}
