import psutil


def collect_cpu() -> dict:
    frequency = psutil.cpu_freq()
    logical_count = psutil.cpu_count(logical=True) or 1
    return {
        "usage_percent": psutil.cpu_percent(interval=None),
        "physical_cores": psutil.cpu_count(logical=False) or 0,
        "logical_cores": logical_count,
        "frequency_mhz": frequency.current if frequency else None,
    }
