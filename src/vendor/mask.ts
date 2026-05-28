// Vendored from kg-skyyflow-klaviyo-bridge v0.2.0

const EMAIL_RE = /^([^@]+)@(.+)$/;
const PHONE_LIKE_RE = /[0-9]/;

export function maskEmail(value: string): string {
  const match = EMAIL_RE.exec(value);
  if (!match) return maskGeneric(value);
  const [, local, domain] = match;
  if (local.length <= 2) return `${"•".repeat(local.length)}@${domain}`;
  return `${local[0]}${"•".repeat(local.length - 2)}${local[local.length - 1]}@${domain}`;
}

export function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 4) return "•".repeat(value.length);
  const lastFour = digits.slice(-4);
  let out = "";
  let digitsSeen = 0;
  const replaceUntilLast = digits.length - 4;
  for (const ch of value) {
    if (PHONE_LIKE_RE.test(ch)) {
      digitsSeen += 1;
      out += digitsSeen <= replaceUntilLast ? "•" : ch;
    } else {
      out += ch;
    }
  }
  if (!out.endsWith(lastFour)) return `•••${lastFour}`;
  return out;
}

export function maskGeneric(value: string): string {
  if (value.length <= 2) return "•".repeat(value.length);
  return `${value[0]}${"•".repeat(value.length - 2)}${value[value.length - 1]}`;
}

export function maskField(field: string, value: string): string {
  if (field === "email" || field.endsWith(".email") || field.endsWith("Email")) {
    return maskEmail(value);
  }
  if (field === "phone_number" || field.endsWith("Phone") || field.endsWith(".phone")) {
    return maskPhone(value);
  }
  return maskGeneric(value);
}
