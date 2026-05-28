import { motion } from "motion/react";
import { Inbox, Send, ShieldCheck } from "lucide-react";

export type PipelinePhase = "idle" | "ingest" | "vault" | "klaviyo";

const STAGES: { id: PipelinePhase; label: string; sub: string; icon: typeof Inbox }[] = [
  { id: "ingest", label: "Webhook ingress", sub: "Raw payload received", icon: Inbox },
  { id: "vault", label: "Skyyflow vault", sub: "Per-field protection applied", icon: ShieldCheck },
  { id: "klaviyo", label: "Klaviyo profile", sub: "Token-safe payload delivered", icon: Send },
];

const PHASE_INDEX: Record<PipelinePhase, number> = {
  idle: -1,
  ingest: 0,
  vault: 1,
  klaviyo: 2,
};

export function PipelineFlow({ phase }: { phase: PipelinePhase }) {
  const activeIndex = PHASE_INDEX[phase];
  return (
    <div className="pipeline-flow" aria-label="Bridge pipeline stages">
      {STAGES.map((stage, idx) => {
        const Icon = stage.icon;
        const isActive = activeIndex >= idx;
        const isCurrent = activeIndex === idx;
        return (
          <div key={stage.id} className="pipeline-stage-wrapper">
            <motion.div
              className={`pipeline-stage ${isActive ? "is-reached" : ""} ${isCurrent ? "is-current" : ""}`}
              animate={{
                scale: isCurrent ? 1.04 : 1,
                boxShadow: isCurrent
                  ? "0 0 0 4px rgba(126, 240, 198, 0.22), 0 28px 70px rgba(0, 0, 0, 0.45)"
                  : "0 18px 50px rgba(0, 0, 0, 0.35)",
              }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
            >
              <div className="pipeline-stage__icon">
                <Icon size={22} strokeWidth={1.6} />
              </div>
              <div className="pipeline-stage__copy">
                <p className="pipeline-stage__label">{stage.label}</p>
                <p className="pipeline-stage__sub">{stage.sub}</p>
              </div>
            </motion.div>
            {idx < STAGES.length - 1 && (
              <div className="pipeline-link" aria-hidden>
                <div className={`pipeline-link__rail ${isActive ? "is-reached" : ""}`} />
                <motion.div
                  key={`dot-${phase}-${idx}`}
                  className="pipeline-link__dot"
                  initial={{ x: "0%", opacity: 0 }}
                  animate={{
                    x: isCurrent ? "100%" : "0%",
                    opacity: isCurrent ? 1 : 0,
                  }}
                  transition={{ duration: 0.7, ease: "easeInOut" }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
