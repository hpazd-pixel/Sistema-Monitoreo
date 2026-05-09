from contextlib import asynccontextmanager
from typing import Literal

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from prometheus_client import CONTENT_TYPE_LATEST, generate_latest
from sqlalchemy import desc
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import MonitoringEvent
from .simulator import simulation_manager


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield
    await simulation_manager.stop()


app = FastAPI(title="Lab de Monitoreo API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SimulationRequest(BaseModel):
    system: Literal["uber", "netflix"]


@app.get("/health")
def health():
    return {
        "status": "ok",
        "simulation_running": simulation_manager.is_running(),
        "active_system": simulation_manager.active_system,
    }


@app.get("/systems")
def systems():
    return {
        "systems": [
            {"id": "uber", "name": "Uber", "description": "Monitoreo de viajes, latencia y saturacion."},
            {"id": "netflix", "name": "Netflix", "description": "Monitoreo de streaming, carga y errores."},
        ]
    }


@app.post("/simulate/start")
async def start_simulation(payload: SimulationRequest):
    started = await simulation_manager.start(payload.system)
    if not started:
        raise HTTPException(status_code=409, detail="Ya existe una simulacion activa.")

    return {
        "message": f"Simulacion iniciada para {payload.system}.",
        "system": payload.system,
    }


@app.post("/simulate/stop")
async def stop_simulation():
    stopped = await simulation_manager.stop()
    return {
        "message": "Simulacion detenida." if stopped else "No habia simulacion activa.",
        "stopped": stopped,
    }


@app.get("/events")
def list_events(limit: int = 25, db: Session = Depends(get_db)):
    safe_limit = min(max(limit, 1), 100)
    events = (
        db.query(MonitoringEvent)
        .order_by(desc(MonitoringEvent.created_at), desc(MonitoringEvent.id))
        .limit(safe_limit)
        .all()
    )

    return [
        {
            "id": event.id,
            "system_name": event.system_name,
            "metric_name": event.metric_name,
            "metric_value": event.metric_value,
            "status": event.status,
            "created_at": event.created_at.isoformat(),
        }
        for event in events
    ]


@app.get("/metrics")
def metrics():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)
