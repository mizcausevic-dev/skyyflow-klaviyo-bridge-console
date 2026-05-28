import type { ReactNode } from "react";

export type StatTone = "healthy" | "watch" | "critical" | "info";

interface StatCardProps {
  label: string;
  value: ReactNode;
  context: ReactNode;
  tone?: StatTone;
  icon?: ReactNode;
}

export function StatCard({ label, value, context, tone = "info", icon }: StatCardProps) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__head">
        <span className="stat-card__label">{label}</span>
        {icon && <span className="stat-card__icon">{icon}</span>}
      </div>
      <strong className="stat-card__value">{value}</strong>
      <p className="stat-card__context">{context}</p>
    </article>
  );
}
