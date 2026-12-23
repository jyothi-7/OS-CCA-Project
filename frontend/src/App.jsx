import { useEffect, useMemo, useState } from "react";
import {
  Activity, Bell, Check, ChevronDown, Cpu, Database, ExternalLink, Gauge,
  MemoryStick, Menu, Pause, Play, Settings2, ShieldAlert, Workflow, X,
} from "lucide-react";
import AlertBanner from "./components/AlertBanner.jsx";
import MetricChart from "./components/MetricChart.jsx";
import ProcessTable, { formatBytes } from "./components/ProcessTable.jsx";
import Sidebar from "./components/Sidebar.jsx";
import StatCard from "./components/StatCard.jsx";
import { useMonitor } from "./hooks/useMonitor.js";

const defaults = {
  refreshSeconds: 2,
  cpuThreshold: 80,
  memoryThreshold: 80,
  theme: "dark",
  showProcesses: true,
};

const titles = {
  overview: ["Overview", "Real-time system performance at a glance"],
  cpu: ["CPU monitoring", "Processor utilization and core activity"],
  memory: ["Memory monitoring", "Physical memory allocation and availability"],
  processes: ["Processes", "Live resource usage by running process"],
  history: ["Performance history", "Session readings and utilization trends"],
  settings: ["Settings", "Tune monitoring behavior and alert thresholds"],
  about: ["About project", "Operating-system resource monitoring, made visible"],
};

function readSettings() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem("system-monitor-settings") || "{}") };
  } catch {
    return defaults;
  }
}

function percent(value) {
  return Number.isFinite(value) ? `${value.toFixed(1)}%` : "—";
}

function formatFrequency(value) {
  return Number.isFinite(value) && value > 0 ? `${(value / 1000).toFixed(2)} GHz` : "Not reported";
}

function average(items, key) {
  if (!items.length) return null;
  return items.reduce((total, item) => total + item[key], 0) / items.length;
}

function Header({ page, overview, connected, demoMode, onToggle, onSettings, onMenu }) {
  const [title, subtitle] = titles[page];
  const timestamp = overview?.updated_at
    ? new Date(overview.updated_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "Waiting for data";
  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenu} aria-label="Toggle navigation"><Menu size={19} /></button>
      <div className="topbar-title"><h1>{title}</h1><p>{subtitle}</p></div>
      <div className="topbar-actions">
        <div className={`connection-status ${connected ? "is-connected" : "is-disconnected"}`}>
          <span className="live-dot" />{demoMode ? "Demo preview" : connected ? "System online" : "API disconnected"}
        </div>
        <div className="updated-time"><span>LAST UPDATED</span><strong>{timestamp}</strong></div>
        {!demoMode && <button className={`monitor-button ${overview?.monitoring ? "" : "monitor-button--stopped"}`} onClick={onToggle} disabled={!connected}>
          {overview?.monitoring ? <Pause size={14} /> : <Play size={14} />}
          {overview?.monitoring ? "Stop" : "Start"}
        </button>}
        <button className="icon-button top-settings" onClick={onSettings} aria-label="Open settings"><Settings2 size={17} /></button>
      </div>
    </header>
  );
}

function Overview({ data, settings, demoMode }) {
  const { overview, history, processes, alerts } = data;
  const cpu = overview?.cpu;
  const memory = overview?.memory;
  return (
    <>
      <AlertBanner alerts={alerts.alerts} demoMode={demoMode} />
      <div className="stats-grid">
        <StatCard label="CPU usage" value={cpu?.usage_percent?.toFixed(1) ?? "—"} unit="%" accent="#48c7e8" icon={Cpu} progress={cpu?.usage_percent} detail={`${cpu?.physical_cores ?? "—"} physical · ${cpu?.logical_cores ?? "—"} logical cores`} />
        <StatCard label="Memory usage" value={memory?.usage_percent?.toFixed(1) ?? "—"} unit="%" accent="#49d6a1" icon={MemoryStick} progress={memory?.usage_percent} detail={`${formatBytes(memory?.used_bytes)} used of ${formatBytes(memory?.total_bytes)}`} />
        <StatCard label="Running processes" value={overview?.process_count?.toLocaleString() ?? "—"} accent="#a78bfa" icon={Workflow} detail="Accessible processes detected" />
        <StatCard label="CPU frequency" value={formatFrequency(cpu?.frequency_mhz)} accent="#eab866" icon={Gauge} detail={`${cpu?.physical_cores ?? "—"} physical / ${cpu?.logical_cores ?? "—"} logical cores`} />
      </div>
      <div className="charts-grid">
        <MetricChart title="CPU utilization" value={cpu?.usage_percent} data={history} dataKey="cpu_percent" color="#48c7e8" demoMode={demoMode} />
        <MetricChart title="Memory utilization" value={memory?.usage_percent} data={history} dataKey="memory_percent" color="#49d6a1" demoMode={demoMode} />
      </div>
      {settings.showProcesses && (
        <div className="process-grid">
          <ProcessTable title="Top processes by CPU" type="cpu" processes={processes} compact />
          <ProcessTable title="Top processes by memory" type="memory" processes={processes} compact />
          <ProcessTable title="Top processes by disk writes" type="disk" processes={processes} compact />
        </div>
      )}
    </>
  );
}

function ResourcePage({ type, data, demoMode }) {
  const cpu = type === "cpu";
  const resource = cpu ? data.overview?.cpu : data.overview?.memory;
  const readings = data.history;
  return (
    <>
      <AlertBanner alerts={data.alerts.alerts.filter((alert) => alert.resource === (cpu ? "CPU" : "Memory"))} demoMode={demoMode} />
      <div className="resource-layout">
        <MetricChart title={`${cpu ? "CPU" : "Memory"} utilization`} value={resource?.usage_percent} data={readings} dataKey={cpu ? "cpu_percent" : "memory_percent"} color={cpu ? "#48c7e8" : "#49d6a1"} demoMode={demoMode} />
        <section className="panel detail-panel">
          <div className="eyebrow">{cpu ? "PROCESSOR DETAILS" : "MEMORY ALLOCATION"}</div>
          {cpu ? (
            <div className="detail-list">
              <div><span>Current utilization</span><strong>{percent(resource?.usage_percent)}</strong></div>
              <div><span>Physical cores</span><strong>{resource?.physical_cores ?? "—"}</strong></div>
              <div><span>Logical processors</span><strong>{resource?.logical_cores ?? "—"}</strong></div>
              <div><span>Current frequency</span><strong>{formatFrequency(resource?.frequency_mhz)}</strong></div>
              <div><span>Process CPU scale</span><strong>Normalized per logical core</strong></div>
            </div>
          ) : (
            <div className="detail-list">
              <div><span>Utilization</span><strong>{percent(resource?.usage_percent)}</strong></div>
              <div><span>Total physical RAM</span><strong>{formatBytes(resource?.total_bytes)}</strong></div>
              <div><span>In use</span><strong>{formatBytes(resource?.used_bytes)}</strong></div>
              <div><span>Available</span><strong>{formatBytes(resource?.available_bytes)}</strong></div>
              <div className="memory-bar"><span style={{ width: `${resource?.usage_percent || 0}%` }} /></div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function HistoryPage({ history, demoMode }) {
  const avgCpu = average(history, "cpu_percent");
  const avgMemory = average(history, "memory_percent");
  const maxCpu = history.length ? Math.max(...history.map((item) => item.cpu_percent)) : null;
  const maxMemory = history.length ? Math.max(...history.map((item) => item.memory_percent)) : null;
  return (
    <>
      <div className="history-summary">
        <div className="history-stat"><span>SESSION READINGS</span><strong>{history.length}</strong><small>Up to 60 recent samples</small></div>
        <div className="history-stat"><span>AVERAGE CPU</span><strong className="text-cyan">{percent(avgCpu)}</strong><small>Current application session</small></div>
        <div className="history-stat"><span>AVERAGE MEMORY</span><strong className="text-green">{percent(avgMemory)}</strong><small>Current application session</small></div>
        <div className="history-stat"><span>MAX CPU / MEMORY</span><strong>{percent(maxCpu)} <i>/</i> {percent(maxMemory)}</strong><small>Peak recorded utilization</small></div>
      </div>
      <div className="charts-grid history-charts">
        <MetricChart title="CPU utilization history" value={history.at(-1)?.cpu_percent} data={history} dataKey="cpu_percent" color="#48c7e8" demoMode={demoMode} />
        <MetricChart title="Memory utilization history" value={history.at(-1)?.memory_percent} data={history} dataKey="memory_percent" color="#49d6a1" demoMode={demoMode} />
      </div>
      <section className="panel readings-panel">
        <div className="eyebrow">RECENT READINGS</div>
        <div className="reading-list">
          {[...history].reverse().slice(0, 12).map((reading) => (
            <div className="reading-row" key={reading.timestamp}>
              <span>{new Date(reading.timestamp).toLocaleTimeString()}</span>
              <span className="text-cyan">CPU {percent(reading.cpu_percent)}</span>
              <span className="text-green">Memory {percent(reading.memory_percent)}</span>
            </div>
          ))}
          {!history.length && <div className="muted small">History will appear after the first system reading.</div>}
        </div>
      </section>
    </>
  );
}

function SettingsPage({ settings, onChange }) {
  return (
    <div className="settings-layout">
      <section className="panel settings-panel">
        <div className="panel-title-row"><div><div className="eyebrow">MONITORING</div><h2>Data collection</h2></div><div className="settings-icon"><Gauge size={17} /></div></div>
        <label className="setting-row"><span><strong>Refresh interval</strong><small>How often the dashboard requests updates</small></span><select value={settings.refreshSeconds} onChange={(e) => onChange("refreshSeconds", Number(e.target.value))}><option value="1">1 second</option><option value="2">2 seconds</option><option value="5">5 seconds</option><option value="10">10 seconds</option></select></label>
        <label className="setting-row"><span><strong>Overview process panels</strong><small>Show top resource-consuming processes on overview</small></span><input className="toggle-input" type="checkbox" checked={settings.showProcesses} onChange={(e) => onChange("showProcesses", e.target.checked)} /></label>
      </section>
      <section className="panel settings-panel">
        <div className="panel-title-row"><div><div className="eyebrow">RESOURCE ALERTS</div><h2>Usage thresholds</h2></div><div className="settings-icon settings-icon--amber"><ShieldAlert size={17} /></div></div>
        <label className="setting-row"><span><strong>CPU warning threshold</strong><small>Alert when processor utilization reaches this level</small></span><div className="range-value"><input type="range" min="50" max="99" value={settings.cpuThreshold} onChange={(e) => onChange("cpuThreshold", Number(e.target.value))} /><b>{settings.cpuThreshold}%</b></div></label>
        <label className="setting-row"><span><strong>Memory warning threshold</strong><small>Alert when physical memory utilization reaches this level</small></span><div className="range-value"><input type="range" min="50" max="99" value={settings.memoryThreshold} onChange={(e) => onChange("memoryThreshold", Number(e.target.value))} /><b>{settings.memoryThreshold}%</b></div></label>
        <p className="settings-hint"><Bell size={14} /> Alerts appear once when a resource crosses into warning or critical state; ongoing readings update the alert without repeating notifications.</p>
      </section>
      <section className="panel settings-panel">
        <div className="panel-title-row"><div><div className="eyebrow">APPEARANCE</div><h2>Interface</h2></div><div className="settings-icon"><MemoryStick size={17} /></div></div>
        <label className="setting-row"><span><strong>Theme</strong><small>Choose the dashboard color scheme</small></span><select value={settings.theme} onChange={(e) => onChange("theme", e.target.value)}><option value="dark">Dark</option><option value="light">Light</option></select></label>
      </section>
      <div className="settings-saved"><Check size={14} /> Preferences are saved automatically in this browser.</div>
    </div>
  );
}

function AboutPage({ demoMode }) {
  return (
    <div className="about-layout">
      <section className="panel about-hero">
        <span className="about-logo"><Activity size={24} /></span>
        <div className="eyebrow">SYSTEM RESOURCE MONITOR</div>
        <h2>Understand what your system is doing.</h2>
        <p>{demoMode ? "An interactive preview of a Windows resource monitor. The public demo uses illustrative sample metrics and does not access your computer." : "A live Windows resource monitor built to make operating-system concepts observable: processor utilization, memory allocation, and per-process resource consumption."}</p>
        <span className="version-badge">VERSION 1.0 · {demoMode ? "ILLUSTRATIVE DEMO DATA" : "LIVE SYSTEM DATA"}</span>
      </section>
      <div className="about-cards">
        <section className="panel concept-card"><Cpu size={18} /><h3>Processor utilization</h3><p>Reads system CPU time and per-process CPU load, normalized over logical processors for a clear, comparable view.</p></section>
        <section className="panel concept-card"><Database size={18} /><h3>Memory management</h3><p>Shows total, used, and available physical memory reported by Windows, with live utilization history.</p></section>
        <section className="panel concept-card"><Workflow size={18} /><h3>Process monitoring</h3><p>Ranks active processes by processor use, resident memory, and cumulative disk bytes written. Processes may exit or restrict access between samples.</p></section>
      </div>
      <section className="panel about-footer"><span>{demoMode ? "Public preview using sample metrics only; no local system data is collected." : "Local-first by design. System metrics are collected on this computer using Python and psutil."}</span><span className="about-tech">React <i>·</i> FastAPI <i>·</i> psutil <i>·</i> Recharts</span></section>
    </div>
  );
}

function ProcessPage({ processes }) {
  return <div className="process-page-grid">
    <ProcessTable title="Processes by CPU usage" type="cpu" processes={processes} />
    <ProcessTable title="Processes by memory usage" type="memory" processes={processes} />
    <ProcessTable title="Processes by cumulative disk writes" type="disk" processes={processes} />
  </div>;
}

export default function App() {
  const [settings, setSettings] = useState(readSettings);
  const [activePage, setActivePage] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("");
  const data = useMonitor(settings);
  const connected = data.demoMode || (!data.error && Boolean(data.overview?.updated_at));

  useEffect(() => {
    localStorage.setItem("system-monitor-settings", JSON.stringify(settings));
    document.documentElement.dataset.theme = settings.theme;
  }, [settings]);

  const alertSignature = useMemo(
    () => data.alerts.alerts.map((item) => `${item.resource}:${item.level}`).sort().join("|"),
    [data.alerts.alerts],
  );
  useEffect(() => {
    if (alertSignature) {
      setNotice(`Resource threshold exceeded: ${alertSignature.replaceAll("|", ", ")}`);
      const timer = window.setTimeout(() => setNotice(""), 6000);
      return () => window.clearTimeout(timer);
    }
    setNotice("");
  }, [alertSignature]);

  function updateSetting(key, value) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  async function toggleMonitoring() {
    await data.toggleMonitoring(!data.overview?.monitoring);
  }

  function navigate(id) {
    setActivePage(id);
    setMobileNav(false);
  }

  const cpu = data.overview?.cpu;
  const memory = data.overview?.memory;
  return (
    <div className="app-shell">
      <Sidebar active={activePage} onNavigate={navigate} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} demoMode={data.demoMode} />
      {mobileNav && <button className="mobile-backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
      <main className="main-area">
        <Header
          page={activePage}
          overview={data.overview}
          connected={connected}
          demoMode={data.demoMode}
          onToggle={toggleMonitoring}
          onSettings={() => navigate("settings")}
          onMenu={() => setMobileNav((value) => !value)}
        />
        {(data.error || data.actionError || data.overview?.error) && (
          <div className="connection-error"><span><span className="error-dot" />{data.error || data.actionError || `Metrics collection error: ${data.overview.error}`}</span><button onClick={data.refresh}>Retry</button></div>
        )}
        {data.loading && !data.overview ? (
          <div className="loading-panel"><span className="spinner" /><strong>Connecting to your system…</strong><span>Collecting live CPU, memory, and process data</span></div>
        ) : !connected && !data.overview ? (
          <div className="offline-panel"><div className="offline-icon"><ExternalLink size={20} /></div><h2>Monitoring API is unavailable</h2><p>Start the FastAPI backend on this computer, then retry the connection.</p><code>cd backend &amp;&amp; uvicorn main:app --reload</code><button className="monitor-button" onClick={data.refresh}>Retry connection</button></div>
        ) : (
          <div className="page-content" key={activePage}>
            {activePage === "overview" && <Overview data={data} settings={settings} demoMode={data.demoMode} />}
            {activePage === "cpu" && <ResourcePage type="cpu" data={data} demoMode={data.demoMode} />}
            {activePage === "memory" && <ResourcePage type="memory" data={data} demoMode={data.demoMode} />}
            {activePage === "processes" && <ProcessPage processes={data.processes} />}
            {activePage === "history" && <HistoryPage history={data.history} demoMode={data.demoMode} />}
            {activePage === "settings" && <SettingsPage settings={settings} onChange={updateSetting} />}
            {activePage === "about" && <AboutPage demoMode={data.demoMode} />}
          </div>
        )}
        {notice && <div className="toast-alert" role="status"><Bell size={15} /><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss alert"><X size={15} /></button></div>}
        <footer className="app-footer"><span><i className={`footer-dot ${connected ? "" : "footer-dot--off"}`} />{data.demoMode ? "Public demo — illustrative sample data" : connected ? "Connected to local Windows system" : "Waiting for backend connection"}</span><span>Refreshes every {settings.refreshSeconds}s <ChevronDown size={12} /></span></footer>
      </main>
    </div>
  );
}
