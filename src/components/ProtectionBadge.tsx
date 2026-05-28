import { Eye, Hash, Lock } from "lucide-react";

import type { ProtectionLevel } from "../vendor";

const META: Record<ProtectionLevel, { label: string; icon: typeof Lock }> = {
  none: { label: "None", icon: Eye },
  masked: { label: "Masked", icon: Hash },
  tokenized: { label: "Tokenized", icon: Lock },
};

export function ProtectionBadge({ level }: { level: ProtectionLevel }) {
  const { label, icon: Icon } = META[level];
  return (
    <span className={`protection-badge protection-badge--${level}`}>
      <Icon size={11} strokeWidth={2} />
      {label}
    </span>
  );
}
