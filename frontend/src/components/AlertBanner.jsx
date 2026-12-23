import { AlertTriangle, CheckCircle2 } from "lucide-react";

export default function AlertBanner({ alerts }) {
  if (!alerts?.length) {
    return <div className="alert-banner alert-banner--normal"><CheckCircle2 size={16} /><span>All monitored resources are within configured thresholds.</span><strong>NORMAL</strong></div>;
  }
  const critical = alerts.some((alert) => alert.level === "critical");
  return (
    <div className={`alert-banner ${critical ? "alert-banner--critical" : "alert-banner--warning"}`}>
      <AlertTriangle size={16} />
      <span>{alerts.map((alert) => `${alert.resource} ${alert.usage_percent.toFixed(1)}%`).join(" · ")}</span>
      <strong>{critical ? "CRITICAL" : "WARNING"}</strong>
    </div>
  );
}
