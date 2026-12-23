import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function StatCard({ label, value, unit, detail, accent, icon: Icon, progress }) {
  return (
    <article className="stat-card" style={{ "--metric-color": accent }}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon"><Icon size={16} /></span>
      </div>
      <div className="stat-value">{value ?? "—"}<span>{unit}</span></div>
      <div className="stat-detail">{detail}</div>
      {progress !== undefined && (
        <div className="stat-progress" role="progressbar" aria-label={`${label} utilization`} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
        </div>
      )}
    </article>
  );
}

export function ChangeIndicator({ value }) {
  return value >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />;
}
