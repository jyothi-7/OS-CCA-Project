const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error("Cannot connect to the monitoring backend. Check that the API is running.");
  }
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      detail = body.detail || detail;
    } catch {
      // Keep the HTTP status message when the server does not return JSON.
    }
    throw new Error(detail);
  }
  return response.json();
}

export async function fetchSnapshot(cpuThreshold, memoryThreshold) {
  const [overview, processes, history, alerts] = await Promise.all([
    request("/api/system/overview"),
    request("/api/system/processes"),
    request("/api/system/history"),
    request(`/api/system/alerts?cpu_threshold=${cpuThreshold}&memory_threshold=${memoryThreshold}`),
  ]);
  return { overview, processes: processes.processes, history: history.readings, alerts };
}

export function setMonitoring(enabled) {
  return request(`/api/monitoring/${enabled ? "start" : "stop"}`, { method: "POST" });
}
