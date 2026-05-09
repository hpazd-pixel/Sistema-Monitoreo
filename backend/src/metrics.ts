import { register, Counter, Gauge, Histogram } from "prom-client";

export const uberEventsTotal = new Counter({
  name: "uber_events_total",
  help: "Total de eventos simulados para Uber",
  registers: [register],
});

export const uberEventsPerSecond = new Gauge({
  name: "uber_events_per_second",
  help: "Eventos por segundo simulados para Uber",
  registers: [register],
});

export const uberTripLatencySeconds = new Histogram({
  name: "uber_trip_latency_seconds",
  help: "Latencia de viajes simulada para Uber",
  buckets: [0.1, 0.3, 0.5, 1, 2, 3, 5],
  registers: [register],
});

export const uberAvailabilityPercent = new Gauge({
  name: "uber_availability_percent",
  help: "Disponibilidad simulada de Uber",
  registers: [register],
});

export const uberSaturationPercent = new Gauge({
  name: "uber_saturation_percent",
  help: "Saturacion simulada de Uber",
  registers: [register],
});

export const netflixViewersCurrent = new Gauge({
  name: "netflix_viewers_current",
  help: "Cantidad actual de usuarios visualizando contenido en Netflix",
  registers: [register],
});

export const netflixContentLoadSeconds = new Histogram({
  name: "netflix_content_load_seconds",
  help: "Tiempo de carga de contenido simulado para Netflix",
  buckets: [0.1, 0.3, 0.5, 1, 2, 3, 5],
  registers: [register],
});

export const netflixFailuresTotal = new Counter({
  name: "netflix_failures_total",
  help: "Total de fallos simulados para Netflix",
  registers: [register],
});

export const netflixAvailabilityPercent = new Gauge({
  name: "netflix_availability_percent",
  help: "Disponibilidad simulada de Netflix",
  registers: [register],
});

export const netflixErrorRatePercent = new Gauge({
  name: "netflix_error_rate_percent",
  help: "Error rate simulado para Netflix",
  registers: [register],
});

export const netflixSaturationPercent = new Gauge({
  name: "netflix_saturation_percent",
  help: "Saturacion simulada de Netflix",
  registers: [register],
});
