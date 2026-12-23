import { useCallback, useEffect, useState } from "react";
import { fetchSnapshot, setMonitoring } from "../services/api.js";

const initialState = {
  overview: null,
  processes: [],
  history: [],
  alerts: { alerts: [], level: "normal" },
  loading: true,
  error: "",
};

const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

function createDemoSnapshot(settings) {
  const now = Date.now();
  const cpuPercent = 27 + Math.sin(now / 7000) * 8;
  const memoryPercent = 58 + Math.sin(now / 24000) * 2;
  const totalBytes = 16 * 1024 ** 3;
  const usedBytes = Math.round(totalBytes * memoryPercent / 100);
  const timestamp = new Date(now).toISOString();
  const history = Array.from({ length: 30 }, (_, index) => {
    const sampleTime = now - (29 - index) * settings.refreshSeconds * 1000;
    return {
      timestamp: new Date(sampleTime).toISOString(),
      cpu_percent: Math.max(5, Math.min(95, 27 + Math.sin(sampleTime / 7000) * 8)),
      memory_percent: 58 + Math.sin(sampleTime / 24000) * 2,
    };
  });
  const processes = [
    ["System", 4, 2.8, 118 * 1024 ** 2, 1.4 * 1024 ** 3],
    ["Browser.exe", 4820, 8.1, 684 * 1024 ** 2, 322 * 1024 ** 2],
    ["Code.exe", 7312, 6.4, 512 * 1024 ** 2, 218 * 1024 ** 2],
    ["Desktop Window Manager", 1120, 3.2, 146 * 1024 ** 2, 84 * 1024 ** 2],
    ["SearchIndexer.exe", 2656, 1.7, 92 * 1024 ** 2, 760 * 1024 ** 2],
    ["Terminal.exe", 9064, 1.1, 78 * 1024 ** 2, 41 * 1024 ** 2],
    ["FileExplorer.exe", 3408, 0.6, 126 * 1024 ** 2, 29 * 1024 ** 2],
    ["Monitor.exe", 10128, 0.4, 64 * 1024 ** 2, 12 * 1024 ** 2],
  ].map(([name, pid, cpu_percent, memory_bytes, disk_write_bytes]) => ({
    name,
    pid,
    cpu_percent,
    memory_bytes,
    disk_write_bytes,
    status: "running",
  }));
  const alerts = [];

  if (cpuPercent >= settings.cpuThreshold) {
    alerts.push({ resource: "CPU", usage_percent: cpuPercent, level: cpuPercent >= 90 ? "critical" : "warning" });
  }
  if (memoryPercent >= settings.memoryThreshold) {
    alerts.push({ resource: "Memory", usage_percent: memoryPercent, level: memoryPercent >= 90 ? "critical" : "warning" });
  }

  return {
    overview: {
      cpu: { usage_percent: cpuPercent, physical_cores: 8, logical_cores: 16, frequency_mhz: 3200 },
      memory: { usage_percent: memoryPercent, total_bytes: totalBytes, used_bytes: usedBytes, available_bytes: totalBytes - usedBytes },
      process_count: 147,
      monitoring: true,
      updated_at: timestamp,
      error: null,
    },
    processes,
    history,
    alerts: { alerts, level: alerts.some((alert) => alert.level === "critical") ? "critical" : alerts.length ? "warning" : "normal" },
    loading: false,
    error: "",
  };
}

export function useMonitor(settings) {
  const [data, setData] = useState(initialState);
  const [actionError, setActionError] = useState("");
  const refresh = useCallback(async () => {
    if (isDemoMode) {
      setData(createDemoSnapshot(settings));
      return;
    }
    try {
      const snapshot = await fetchSnapshot(settings.cpuThreshold, settings.memoryThreshold);
      setData((current) => ({ ...current, ...snapshot, loading: false, error: "" }));
    } catch (error) {
      setData((current) => ({ ...current, loading: false, error: error.message }));
    }
  }, [settings.cpuThreshold, settings.memoryThreshold, settings.refreshSeconds]);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, settings.refreshSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [refresh, settings.refreshSeconds]);

  const toggleMonitoring = useCallback(async (enabled) => {
    if (isDemoMode) return;
    setActionError("");
    try {
      await setMonitoring(enabled);
      await refresh();
    } catch (error) {
      setActionError(error.message);
    }
  }, [refresh]);

  return { ...data, actionError, toggleMonitoring, refresh, demoMode: isDemoMode };
}
