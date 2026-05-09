"use client";

import { useEffect, useMemo, useState } from "react";

import MetricCard from "@/components/MetricCard";
import SystemSelector from "@/components/SystemSelector";

type MonitoringEvent = {
  id: number;
  system_name: "uber" | "netflix";
  metric_name: string;
  metric_value: number;
  status: string;
  created_at: string;
};

type MetricsMap = Record<string, number>;

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const systems = [
  {
    id: "uber" as const,
    name: "Uber",
    description: "Simula viajes, latencia de trayectos, disponibilidad del servicio y saturacion operativa.",
    accent: "#000000"
  },
  {
    id: "netflix" as const,
    name: "Netflix",
    description: "Simula espectadores activos, tiempos de carga, disponibilidad y fallos de streaming.",
    accent: "#e50914"
  }
];

const metricLabels: Record<string, { title: string; hint: string; format: (value: number) => string }> = {
  uber_events_per_second: {
    title: "Eventos Uber/s",
    hint: "Actividad de eventos simulados.",
    format: (value) => `${value.toFixed(0)} ev/s`
  },
  uber_trip_latency_seconds: {
    title: "Latencia Uber",
    hint: "Tiempo promedio simulado por viaje.",
    format: (value) => `${value.toFixed(2)} s`
  },
  uber_availability_percent: {
    title: "Disponibilidad Uber",
    hint: "Porcentaje estimado de disponibilidad.",
    format: (value) => `${value.toFixed(2)}%`
  },
  uber_saturation_percent: {
    title: "Saturacion Uber",
    hint: "Uso de capacidad en el sistema.",
    format: (value) => `${value.toFixed(2)}%`
  },
  netflix_viewers_current: {
    title: "Viewers Netflix",
    hint: "Usuarios activos en este instante.",
    format: (value) => `${value.toFixed(0)}`
  },
  netflix_content_load_seconds: {
    title: "Carga Netflix",
    hint: "Tiempo simulado de carga de contenido.",
    format: (value) => `${value.toFixed(2)} s`
  },
  netflix_failures_total: {
    title: "Fallos Netflix",
    hint: "Fallos generados en la ultima muestra.",
    format: (value) => `${value.toFixed(0)}`
  },
  netflix_availability_percent: {
    title: "Disponibilidad Netflix",
    hint: "Nivel de servicio estimado.",
    format: (value) => `${value.toFixed(2)}%`
  },
  netflix_error_rate_percent: {
    title: "Error Rate Netflix",
    hint: "Porcentaje de error simulado.",
    format: (value) => `${value.toFixed(2)}%`
  }
};

export default function HomePage() {
  const [selectedSystem, setSelectedSystem] = useState<"uber" | "netflix">("uber");
  const [events, setEvents] = useState<MonitoringEvent[]>([]);
  const [message, setMessage] = useState("Selecciona un sistema y ejecuta la simulacion.");
  const [isRunning, setIsRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const loadEvents = async () => {
    const response = await fetch(`${API_URL}/events?limit=20`, { cache: "no-store" });
    const data: MonitoringEvent[] = await response.json();
    setEvents(data);
  };

  const loadHealth = async () => {
    const response = await fetch(`${API_URL}/health`, { cache: "no-store" });
    const data = await response.json();
    setIsRunning(Boolean(data.simulation_running));
    if (data.active_system) {
      setSelectedSystem(data.active_system);
    }
  };

  const refreshData = async () => {
    try {
      await Promise.all([loadEvents(), loadHealth()]);
    } catch {
      setMessage("No fue posible conectar con el backend.");
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 3000);
    return () => clearInterval(interval);
  }, []);

  const latestMetrics = useMemo(() => {
    const metrics: MetricsMap = {};

    events
      .filter((event) => event.system_name === selectedSystem)
      .forEach((event) => {
        if (!(event.metric_name in metrics)) {
          metrics[event.metric_name] = event.metric_value;
        }
      });

    return metrics;
  }, [events, selectedSystem]);

  const visibleCards = useMemo(() => {
    const names =
      selectedSystem === "uber"
        ? [
            "uber_events_per_second",
            "uber_trip_latency_seconds",
            "uber_availability_percent",
            "uber_saturation_percent"
          ]
        : [
            "netflix_viewers_current",
            "netflix_content_load_seconds",
            "netflix_failures_total",
            "netflix_error_rate_percent"
          ];

    return names.map((metricName) => {
      const config = metricLabels[metricName];
      const value = latestMetrics[metricName];

      return {
        title: config.title,
        hint: config.hint,
        value: value !== undefined ? config.format(value) : "Sin datos"
      };
    });
  }, [latestMetrics, selectedSystem]);

  const handleStart = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/simulate/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ system: selectedSystem })
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "No se pudo iniciar la simulacion.");
      } else {
        setMessage(data.message);
      }
      await refreshData();
    } catch {
      setMessage("Error de conexion al iniciar la simulacion.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStop = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/simulate/stop`, {
        method: "POST"
      });
      const data = await response.json();
      setMessage(data.message);
      await refreshData();
    } catch {
      setMessage("Error de conexion al detener la simulacion.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredEvents = events.filter((event) => event.system_name === selectedSystem);

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="animate-slide-in space-y-4 rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-900/20 via-purple-900/10 to-slate-900/20 p-8 backdrop-blur-sm">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-blue-400">Monitoreo en tiempo real</span>
              <h1 className="mt-2 text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 sm:text-5xl">
                Sistema de Observabilidad
              </h1>
              <p className="mt-4 max-w-2xl text-slate-300">
                Monitorea y simula eventos en tiempo real de Uber y Netflix. Visualiza metricas, latencia y disponibilidad del servicio.
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-4 border-t border-slate-700/50">
            <a 
              href="http://localhost:9090" 
              target="_blank" 
              rel="noreferrer"
              className="group flex items-center gap-3 rounded-xl bg-slate-800/50 px-4 py-3 transition hover:bg-slate-700/50 hover:border-blue-400/30 border border-slate-700/30"
            >
              <span className="text-xl">📊</span>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400 group-hover:text-blue-300">Prometheus</div>
                <div className="text-sm text-slate-300">localhost:9090</div>
              </div>
            </a>
            <a 
              href="http://localhost:3001" 
              target="_blank" 
              rel="noreferrer"
              className="group flex items-center gap-3 rounded-xl bg-slate-800/50 px-4 py-3 transition hover:bg-slate-700/50 hover:border-purple-400/30 border border-slate-700/30"
            >
              <span className="text-xl">📈</span>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400 group-hover:text-purple-300">Grafana</div>
                <div className="text-sm text-slate-300">localhost:3001</div>
              </div>
            </a>
            <a 
              href="http://localhost:8000/metrics" 
              target="_blank" 
              rel="noreferrer"
              className="group flex items-center gap-3 rounded-xl bg-slate-800/50 px-4 py-3 transition hover:bg-slate-700/50 hover:border-pink-400/30 border border-slate-700/30"
            >
              <span className="text-xl">⚙️</span>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400 group-hover:text-pink-300">Metricas</div>
                <div className="text-sm text-slate-300">localhost:8000</div>
              </div>
            </a>
          </div>
        </div>

        {/* System Selector & Controls */}
        <div className="animate-slide-in rounded-3xl border border-blue-500/20 bg-gradient-to-br from-slate-900/30 to-blue-900/20 p-8 backdrop-blur-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-100">Selector de Sistema</h2>
              <p className="mt-1 text-sm text-slate-400">Elige que dominio deseas monitorear</p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 px-4 py-2 border border-blue-400/30">
              <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
              <span className="text-sm font-semibold text-slate-200">
                {isRunning ? "En ejecución" : "Detenido"}
              </span>
            </div>
          </div>

          <SystemSelector
            options={systems}
            selectedSystem={selectedSystem}
            onSelect={setSelectedSystem}
          />

          {/* Control Buttons */}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleStart}
              disabled={isLoading || isRunning}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 disabled:from-gray-600 disabled:to-gray-700 hover:shadow-lg hover:shadow-green-500/50"
            >
              <span className="relative z-10">▶ Iniciar simulación</span>
            </button>
            <button
              type="button"
              onClick={handleStop}
              disabled={isLoading || !isRunning}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-red-500 to-rose-500 px-6 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 disabled:from-gray-600 disabled:to-gray-700 hover:shadow-lg hover:shadow-red-500/50"
            >
              <span className="relative z-10">⏹ Detener simulación</span>
            </button>
          </div>

          {/* Status Message */}
          <div className="mt-6 rounded-xl border border-slate-700/50 bg-slate-800/50 p-4">
            <p className="text-sm text-slate-300">
              <span className="font-semibold text-slate-200">Estado: </span>
              {message}
            </p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="animate-slide-in rounded-3xl border border-blue-500/20 bg-gradient-to-br from-slate-900/30 to-purple-900/20 p-8 backdrop-blur-sm">
          <h2 className="text-2xl font-bold text-slate-100 mb-2">Metricas Principales</h2>
          <p className="text-sm text-slate-400 mb-6">Valores más recientes del sistema {selectedSystem === 'uber' ? 'Uber' : 'Netflix'}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {visibleCards.map((card) => (
              <MetricCard key={card.title} title={card.title} value={card.value} hint={card.hint} />
            ))}
          </div>
        </div>

        {/* Events Table */}
        <div className="animate-slide-in rounded-3xl border border-blue-500/20 bg-gradient-to-br from-slate-900/30 to-blue-900/10 p-8 backdrop-blur-sm">
          <h2 className="text-2xl font-bold text-slate-100 mb-2">Ultimos Eventos</h2>
          <p className="text-sm text-slate-400 mb-6">Últimos eventos capturados para {selectedSystem === 'uber' ? 'Uber' : 'Netflix'}</p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="px-4 py-3 font-bold text-slate-200">ID</th>
                  <th className="px-4 py-3 font-bold text-slate-200">Metrica</th>
                  <th className="px-4 py-3 font-bold text-slate-200">Valor</th>
                  <th className="px-4 py-3 font-bold text-slate-200">Estado</th>
                  <th className="px-4 py-3 font-bold text-slate-200">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.length === 0 ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-slate-500 col-span-5" colSpan={5}>
                      Aun no hay eventos. Inicia una simulación para ver datos.
                    </td>
                  </tr>
                ) : (
                  filteredEvents.map((event, idx) => (
                    <tr 
                      key={event.id} 
                      className="border-b border-slate-800/50 transition hover:bg-slate-800/20"
                      style={{ animationDelay: `${idx * 0.05}s` }}
                    >
                      <td className="px-4 py-3 font-mono text-blue-400">#{event.id}</td>
                      <td className="px-4 py-3 text-slate-300">{event.metric_name}</td>
                      <td className="px-4 py-3 font-mono text-purple-400">{event.metric_value.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest ${
                          event.status === 'healthy' 
                            ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                            : event.status === 'warning'
                            ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                            : 'bg-red-500/20 text-red-300 border border-red-500/30'
                        }`}>
                          {event.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {new Date(event.created_at).toLocaleString("es-GT")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
