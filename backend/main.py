from contextlib import asynccontextmanager

import psutil
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from monitoring_service import prime_cpu_counters, service
from routes.monitoring import router as monitoring_router
from routes.system import router as system_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    prime_cpu_counters()
    await service.start()
    yield
    await service.stop()


app = FastAPI(title="System Resource Monitor API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
app.include_router(system_router)
app.include_router(monitoring_router)


@app.exception_handler(psutil.Error)
async def handle_psutil_error(_: Request, error: psutil.Error) -> JSONResponse:
    return JSONResponse(
        status_code=503,
        content={"detail": f"Unable to read system metrics: {error}"},
    )


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}
