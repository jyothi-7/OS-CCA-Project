import {
  Activity, ChevronLeft, ChevronRight, CircleHelp, Cpu, Gauge, History,
  MemoryStick, Settings2, Workflow,
} from "lucide-react";

const navigation = [
  { id: "overview", label: "Overview", icon: Gauge, group: "MONITOR" },
  { id: "cpu", label: "CPU monitoring", icon: Cpu },
  { id: "memory", label: "Memory monitoring", icon: MemoryStick },
  { id: "processes", label: "Processes", icon: Workflow },
  { id: "history", label: "Performance history", icon: History, group: "MANAGE" },
  { id: "settings", label: "Settings", icon: Settings2 },
  { id: "about", label: "About project", icon: CircleHelp },
];

export default function Sidebar({ active, onNavigate, collapsed, onToggle, demoMode = false }) {
  return (
    <aside className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}>
      <button className="brand" onClick={() => onNavigate("overview")} aria-label="Go to overview">
        <span className="brand-mark"><Activity size={19} /></span>
        {!collapsed && <span className="brand-copy"><strong>System Monitor</strong><small>RESOURCE CONSOLE</small></span>}
      </button>
      <div className="sidebar-label">{!collapsed && "WORKSPACE"}</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ id, label, icon: Icon, group }) => (
          <div key={id}>
            {group && <div className="nav-group">{!collapsed && group}</div>}
            <button
              className={`nav-item ${active === id ? "nav-item--active" : ""}`}
              onClick={() => onNavigate(id)}
              title={collapsed ? label : undefined}
              aria-current={active === id ? "page" : undefined}
            >
              <Icon size={17} strokeWidth={1.8} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && active === id && <span className="nav-active-dot" />}
            </button>
          </div>
        ))}
      </nav>
      <div className="sidebar-bottom">
        {!collapsed && <div className="sidebar-footnote"><span className="live-dot" />{demoMode ? "Public preview · sample data" : "Local system · Windows"}</div>}
        <button className="collapse-button" onClick={onToggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {!collapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  );
}
