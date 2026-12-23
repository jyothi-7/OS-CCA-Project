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

export function useMonitor(settings) {
  const [data, setData] = useState(initialState);
  const [actionError, setActionError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const snapshot = await fetchSnapshot(settings.cpuThreshold, settings.memoryThreshold);
      setData((current) => ({ ...current, ...snapshot, loading: false, error: "" }));
    } catch (error) {
      setData((current) => ({ ...current, loading: false, error: error.message }));
    }
  }, [settings.cpuThreshold, settings.memoryThreshold]);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, settings.refreshSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [refresh, settings.refreshSeconds]);

  const toggleMonitoring = useCallback(async (enabled) => {
    setActionError("");
    try {
      await setMonitoring(enabled);
      await refresh();
    } catch (error) {
      setActionError(error.message);
    }
  }, [refresh]);

  return { ...data, actionError, toggleMonitoring, refresh };
}
