import psutil


def collect_processes(logical_cores: int) -> list[dict]:
    processes = []
    for process in psutil.process_iter(
        ["pid", "name", "status", "memory_info", "io_counters"]
    ):
        try:
            info = process.info
            name = info.get("name") or "Unknown"
            if name.lower() in {"system idle process", "idle"}:
                continue

            memory_info = info.get("memory_info")
            io_counters = info.get("io_counters")
            processes.append(
                {
                    "pid": info["pid"],
                    "name": name,
                    "status": info.get("status") or "unknown",
                    "cpu_percent": round(process.cpu_percent(interval=None) / logical_cores, 2),
                    "memory_bytes": memory_info.rss if memory_info else 0,
                    "disk_write_bytes": io_counters.write_bytes if io_counters else None,
                }
            )
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            continue

    return processes
