from fastapi import APIRouter

from monitoring_service import service

router = APIRouter(prefix="/api/monitoring", tags=["monitoring"])


@router.post("/start")
async def start_monitoring() -> dict:
    await service.start()
    return service.status()


@router.post("/stop")
async def stop_monitoring() -> dict:
    await service.stop()
    return service.status()
