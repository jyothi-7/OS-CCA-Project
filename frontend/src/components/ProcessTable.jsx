import { useMemo, useState } from "react";
import { ArrowDownWideNarrow, Search } from "lucide-react";

function formatBytes(bytes) {
  if (bytes == null) return "Unavailable";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / (1024 ** index)).toFixed(index ? 1 : 0)} ${units[index]}`;
}

const columns = {
  cpu: { label: "CPU", key: "cpu_percent", render: (p) => `${p.cpu_percent.toFixed(1)}%` },
  memory: { label: "Memory", key: "memory_bytes", render: (p) => formatBytes(p.memory_bytes) },
  disk: { label: "Cumulative writes", key: "disk_write_bytes", render: (p) => formatBytes(p.disk_write_bytes) },
};

export default function ProcessTable({ title, type, processes, compact = false }) {
  const [query, setQuery] = useState("");
  const [sortDirection, setSortDirection] = useState("desc");
  const column = columns[type];
  const rows = useMemo(() => {
    const filtered = processes.filter((p) => `${p.name} ${p.pid}`.toLowerCase().includes(query.toLowerCase()));
    return filtered.sort((a, b) => {
      const first = a[column.key] ?? -1;
      const second = b[column.key] ?? -1;
      return sortDirection === "desc" ? second - first : first - second;
    }).slice(0, 10);
  }, [processes, query, sortDirection, column.key]);

  return (
    <section className={`panel process-panel ${compact ? "process-panel--compact" : ""}`}>
      <div className="process-heading">
        <div><div className="eyebrow">{title}</div><span className="muted small">{rows.length} processes shown</span></div>
        <button className="icon-button" onClick={() => setSortDirection((value) => value === "desc" ? "asc" : "desc")} aria-label={`Sort ${title} ${sortDirection === "desc" ? "ascending" : "descending"}`} title="Change sort direction">
          <ArrowDownWideNarrow size={15} className={sortDirection === "asc" ? "sort-flipped" : ""} />
        </button>
      </div>
      <label className="process-search">
        <Search size={14} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or PID" aria-label={`Search ${title}`} />
        <span>{column.label}</span>
      </label>
      <div className="table-scroll">
        <table>
          <thead><tr><th>PROCESS</th><th>PID</th><th>{column.label.toUpperCase()}</th></tr></thead>
          <tbody>
            {rows.map((process) => (
              <tr key={`${type}-${process.pid}`}>
                <td><span className="process-name"><i className={`status-dot status-${process.status}`} />{process.name}</span></td>
                <td className="mono">{process.pid}</td>
                <td className="value-cell">{column.render(process)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td className="empty-row" colSpan="3">No matching processes</td></tr>}
          </tbody>
        </table>
      </div>
      {type === "disk" && <div className="table-note">Cumulative bytes written since process start, not write speed.</div>}
    </section>
  );
}

export { formatBytes };
