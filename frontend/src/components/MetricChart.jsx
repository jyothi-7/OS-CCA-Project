import { useMemo } from "react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

function tickTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function MetricChart({ title, value, data, dataKey, color, unit = "%", subtitle, demoMode = false }) {
  const chartData = useMemo(
    () => data.map((item) => ({ ...item, time: tickTime(item.timestamp) })),
    [data],
  );
  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">{title}</div>
          <div className="chart-reading" style={{ "--metric-color": color }}>
            {Number.isFinite(value) ? `${value.toFixed(1)}${unit}` : "—"}
            {subtitle && <span>{subtitle}</span>}
          </div>
        </div>
        <span className="chart-legend"><i style={{ backgroundColor: color }} />{demoMode ? "Demo" : "Live"}</span>
      </div>
      <div className="chart-canvas">
        {chartData.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 4, bottom: 0, left: -18 }}>
              <defs>
                <linearGradient id={`fill-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.19} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#272b34" strokeDasharray="3 5" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: "#777f8d", fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={32} />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: "#777f8d", fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(tick) => `${tick}%`} />
              <Tooltip
                contentStyle={{ background: "#191d24", border: "1px solid #303641", borderRadius: 6, color: "#e8ebf0", fontSize: 12 }}
                labelStyle={{ color: "#8d96a5", marginBottom: 4 }}
                formatter={(item) => [`${Number(item).toFixed(1)}%`, title]}
              />
              <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fill={`url(#fill-${dataKey})`} isAnimationActive animationDuration={450} />
            </AreaChart>
          </ResponsiveContainer>
        ) : <div className="chart-empty">Waiting for the first system reading…</div>}
      </div>
    </section>
  );
}
