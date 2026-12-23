from fastapi import APIRouter, Query

from monitoring_service import service

router = APIRouter(prefix="/api/system", tags=["system"])


@router.get("/overview")
def overview() -> dict:
    return service.overview()


@router.get("/cpu")
def cpu() -> dict:
    return service.cpu()


@router.get("/memory")
def memory() -> dict:
    return service.memory()


@router.get("/processes")
def processes() -> dict:
    items = service.processes()
    return {
        "processes": items,
        "disk_write_note": "Cumulative bytes written since each process started; not an instantaneous write speed.",
    }


@router.get("/history")
def history() -> dict:
    return {"readings": service.history()}


@router.get("/alerts")
def alerts(
    cpu_threshold: float = Query(default=80, ge=1, le=100),
    memory_threshold: float = Query(default=80, ge=1, le=100),
) -> dict:
    return service.alerts(cpu_threshold, memory_threshold)
