# System Resource Monitor

A local-first Windows dashboard for observing CPU utilization, physical memory, running processes, cumulative process disk writes, and resource alerts. The FastAPI backend collects real system data with `psutil`; the React dashboard polls it over REST and keeps up to 60 readings for the current backend session.

## Public demo

The public UI preview is published at <https://jyothi-7.github.io/OS-CCA-Project/>. It uses clearly labeled illustrative sample metrics; it cannot access a visitor's computer. The GitHub Actions workflow publishes updates when changes are pushed to `main`.

If the page has not been published yet, enable **Settings → Pages → Build and deployment → Source: GitHub Actions** in the repository. The first workflow run will then build and deploy the site.

## Requirements

- Windows 10 or 11
- Python 3.10 or newer
- Node.js 18 or newer (includes npm)

## Run on Windows

Open two PowerShell terminals in the project folder.

### 1. Start the API

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

The API is available at `http://127.0.0.1:8000`. Interactive endpoint documentation is at `http://127.0.0.1:8000/docs`.

### 2. Start the dashboard

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://127.0.0.1:5173`). Keep both terminals running. The dashboard starts in live mode and clearly reports an API connection failure if the backend is unavailable; it does not substitute sample metrics.

## Dashboard features

- Overview cards for current CPU, RAM, processor cores/frequency, and process count.
- Live CPU and memory charts with a 0–100% scale and up to 60 session readings.
- CPU, memory, and cumulative disk-write process rankings, each searchable and sortable, with the top 10 results shown.
- Configurable CPU/RAM alert thresholds and refresh rate; browser-local preferences persist between visits.
- Start/stop control for backend sampling, dark/light themes, performance history, and a responsive layout.

Per-process CPU is normalized by logical processor count. Disk-write totals are cumulative bytes reported by each process since it started, not an instantaneous write rate. Processes that exit or deny access during collection are skipped without interrupting the rest of the snapshot.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | API health check |
| GET | `/api/system/overview` | CPU, memory, process count, and monitoring state |
| GET | `/api/system/cpu` | CPU utilization, core counts, and frequency |
| GET | `/api/system/memory` | Physical memory totals and utilization |
| GET | `/api/system/processes` | Accessible process metrics |
| GET | `/api/system/history` | Up to 60 CPU/memory samples |
| GET | `/api/system/alerts` | Current alerts (`cpu_threshold` and `memory_threshold` query parameters) |
| POST | `/api/monitoring/start` | Start the shared sampling loop |
| POST | `/api/monitoring/stop` | Stop the shared sampling loop |

The backend samples once every two seconds and maintains only one sampling task. The web client can request snapshots at a configurable interval. API access is restricted by CORS to the local Vite development origins.
