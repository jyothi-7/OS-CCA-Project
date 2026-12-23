import psutil


def collect_memory() -> dict:
    memory = psutil.virtual_memory()
    return {
        "usage_percent": memory.percent,
        "total_bytes": memory.total,
        "used_bytes": memory.used,
        "available_bytes": memory.available,
    }
