import asyncio
import random
from datetime import datetime
from threading import Lock
from typing import Callable

from prometheus_client import Counter, Gauge, Histogram
from sqlalchemy.orm import Session

from .database import SessionLocal
from .models import MonitoringEvent


UBER_EVENTS_TOTAL = Counter(
    "uber_events_total",
    "Total de eventos simulados para Uber",
)
UBER_EVENTS_PER_SECOND = Gauge(
    "uber_events_per_second",
    "Eventos por segundo simulados para Uber",
)
UBER_TRIP_LATENCY_SECONDS = Histogram(
    "uber_trip_latency_seconds",
    "Latencia de viajes simulada para Uber",
    buckets=(0.1, 0.3, 0.5, 1, 2, 3, 5),
)
UBER_AVAILABILITY_PERCENT = Gauge(
    "uber_availability_percent",
    "Disponibilidad simulada de Uber",
)
UBER_SATURATION_PERCENT = Gauge(
    "uber_saturation_percent",
    "Saturacion simulada de Uber",
)

NETFLIX_VIEWERS_CURRENT = Gauge(
    "netflix_viewers_current",
    "Cantidad actual de usuarios visualizando contenido en Netflix",
)
NETFLIX_CONTENT_LOAD_SECONDS = Histogram(
    "netflix_content_load_seconds",
    "Tiempo de carga de contenido simulado para Netflix",
    buckets=(0.1, 0.3, 0.5, 1, 2, 3, 5),
)
NETFLIX_FAILURES_TOTAL = Counter(
    "netflix_failures_total",
    "Total de fallos simulados para Netflix",
)
NETFLIX_AVAILABILITY_PERCENT = Gauge(
    "netflix_availability_percent",
    "Disponibilidad simulada de Netflix",
)
NETFLIX_ERROR_RATE_PERCENT = Gauge(
    "netflix_error_rate_percent",
    "Porcentaje de error simulado para Netflix",
)


MetricWriter = Callable[[Session, str, float, str], None]


class SimulationManager:
    def __init__(self):
        self._task: asyncio.Task | None = None
        self._stop_event = asyncio.Event()
        self._lock = Lock()
        self.active_system: str | None = None

    def is_running(self) -> bool:
        return self._task is not None and not self._task.done()

    async def start(self, system: str) -> bool:
        with self._lock:
            if self.is_running():
                return False

            self.active_system = system
            self._stop_event = asyncio.Event()
            self._task = asyncio.create_task(self._run(system))
            return True

    async def stop(self) -> bool:
        with self._lock:
            if not self.is_running():
                self.active_system = None
                return False

            self._stop_event.set()
            task = self._task

        if task:
            await task

        with self._lock:
            self._task = None
            self.active_system = None

        return True

    async def _run(self, system: str) -> None:
        try:
            while not self._stop_event.is_set():
                db = SessionLocal()
                try:
                    if system == "uber":
                        self._simulate_uber(db)
                    elif system == "netflix":
                        self._simulate_netflix(db)
                    db.commit()
                finally:
                    db.close()

                await asyncio.sleep(1)
        finally:
            self._task = None

    def _save_event(self, db: Session, system_name: str, metric_name: str, metric_value: float, status: str) -> None:
        event = MonitoringEvent(
            system_name=system_name,
            metric_name=metric_name,
            metric_value=metric_value,
            status=status,
            created_at=datetime.utcnow(),
        )
        db.add(event)

    def _simulate_uber(self, db: Session) -> None:
        events_per_second = random.randint(80, 180)
        trip_latency = round(random.uniform(0.4, 2.5), 3)
        availability = round(random.uniform(96.5, 99.9), 2)
        saturation = round(random.uniform(45.0, 95.0), 2)
        status = "healthy" if availability >= 98 and saturation < 85 else "warning"

        UBER_EVENTS_TOTAL.inc(events_per_second)
        UBER_EVENTS_PER_SECOND.set(events_per_second)
        UBER_TRIP_LATENCY_SECONDS.observe(trip_latency)
        UBER_AVAILABILITY_PERCENT.set(availability)
        UBER_SATURATION_PERCENT.set(saturation)

        self._save_event(db, "uber", "uber_events_per_second", float(events_per_second), status)
        self._save_event(db, "uber", "uber_trip_latency_seconds", trip_latency, status)
        self._save_event(db, "uber", "uber_availability_percent", availability, status)
        self._save_event(db, "uber", "uber_saturation_percent", saturation, status)

    def _simulate_netflix(self, db: Session) -> None:
        viewers_current = random.randint(1200, 5000)
        content_load = round(random.uniform(0.2, 3.0), 3)
        failure_increment = random.randint(0, 3)
        availability = round(random.uniform(97.0, 99.9), 2)
        error_rate = round(random.uniform(0.1, 4.5), 2)
        status = "healthy" if availability >= 98 and error_rate < 2.5 else "warning"

        NETFLIX_VIEWERS_CURRENT.set(viewers_current)
        NETFLIX_CONTENT_LOAD_SECONDS.observe(content_load)
        NETFLIX_AVAILABILITY_PERCENT.set(availability)
        NETFLIX_ERROR_RATE_PERCENT.set(error_rate)
        if failure_increment > 0:
            NETFLIX_FAILURES_TOTAL.inc(failure_increment)

        self._save_event(db, "netflix", "netflix_viewers_current", float(viewers_current), status)
        self._save_event(db, "netflix", "netflix_content_load_seconds", content_load, status)
        self._save_event(db, "netflix", "netflix_failures_total", float(failure_increment), status)
        self._save_event(db, "netflix", "netflix_availability_percent", availability, status)
        self._save_event(db, "netflix", "netflix_error_rate_percent", error_rate, status)


simulation_manager = SimulationManager()
