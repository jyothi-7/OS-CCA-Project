import asyncio
from collections import deque
from datetime import datetime, timezone
from threading import RLock

import psutil

from cpu_monitor import collect_cpu
from memory_monitor import collect_memory
from process_monitor import collect_processes


class MonitoringService:
    def __init__(self, interval_seconds: float = 2.0) -> None:
        self.interval_seconds = interval_seconds
        self._lock = RLock()
        self._running = False
        self._task: asyncio.Task | None = None
        self._cpu: dict = {}
        self._memory: dict = {}
        self._processes: list[dict] = []
        self._updated_at: str | None = None
        self._last_error: str | None = None
        self._history: deque[dict] = deque(maxlen=60)

    async def start(self) -> None:
        if self._running:
            return
        self._running = True
        self._task = asyncio.create_task(self._collect_loop())

    async def stop(self) -> None:
        self._running = False
        task = self._task
        self._task = None
        if task:
            task.cancel()
            try:
                await task
            except asyncio.CancelledError:
                pass

    async def _collect_loop(self) -> None:
        while self._running:
            try:
                await asyncio.to_thread(self._collect)
            except psutil.Error as error:
                with self._lock:
                    self._last_error = str(error)
            await asyncio.sleep(self.interval_seconds)

    def _collect(self) -> None:
        cpu = collect_cpu()
        memory = collect_memory()
        processes = collect_processes(cpu["logical_cores"])
        updated_at = datetime.now(timezone.utc).isoformat()
        with self._lock:
            self._cpu = cpu
            self._memory = memory
            self._processes = processes
            self._updated_at = updated_at
            self._last_error = None
            self._history.append(
                {
                    "timestamp": updated_at,
                    "cpu_percent": cpu["usage_percent"],
                    "memory_percent": memory["usage_percent"],
                }
            )

    def overview(self) -> dict:
        with self._lock:
            return {
                "cpu": dict(self._cpu),
                "memory": dict(self._memory),
                "process_count": len(self._processes),
                "monitoring": self._running,
                "updated_at": self._updated_at,
                "error": self._last_error,
            }

    def cpu(self) -> dict:
        with self._lock:
            return dict(self._cpu)

    def memory(self) -> dict:
        with self._lock:
            return dict(self._memory)

    def processes(self) -> list[dict]:
        with self._lock:
            return [dict(process) for process in self._processes]

    def history(self) -> list[dict]:
        with self._lock:
            return list(self._history)

    def alerts(self, cpu_threshold: float, memory_threshold: float) -> dict:
        with self._lock:
            cpu_usage = self._cpu.get("usage_percent", 0)
            memory_usage = self._memory.get("usage_percent", 0)
        alert_items = []
        for resource, usage, threshold in (
            ("CPU", cpu_usage, cpu_threshold),
            ("Memory", memory_usage, memory_threshold),
        ):
            if usage >= threshold:
                level = "critical" if usage >= min(threshold + 10, 95) else "warning"
                alert_items.append(
                    {
                        "resource": resource,
                        "usage_percent": usage,
                        "threshold_percent": threshold,
                        "level": level,
                        "message": f"{resource} usage is {usage:.1f}%, above the {threshold:.0f}% threshold.",
                    }
                )
        level = "critical" if any(item["level"] == "critical" for item in alert_items) else (
            "warning" if alert_items else "normal"
        )
        return {"alerts": alert_items, "level": level}

    def status(self) -> dict:
        return {"monitoring": self._running}


service = MonitoringService()


def prime_cpu_counters() -> None:
    psutil.cpu_percent(interval=None)
