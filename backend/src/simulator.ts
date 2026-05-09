import * as metrics from "./metrics.js";
import { insertMonitoringEvent } from "./database.js";

type SystemType = "uber" | "netflix";

interface SimulationManager {
  isRunning: boolean;
  activeSystem: SystemType | null;
  start: (system: SystemType) => Promise<boolean>;
  stop: () => Promise<boolean>;
}

const simulationManager: SimulationManager = {
  isRunning: false,
  activeSystem: null,
  start: async function (system: SystemType): Promise<boolean> {
    if (this.isRunning) {
      return false;
    }

    this.isRunning = true;
    this.activeSystem = system;

    if (system === "uber") {
      simulateUber();
    } else if (system === "netflix") {
      simulateNetflix();
    }

    return true;
  },

  stop: async function (): Promise<boolean> {
    if (!this.isRunning) {
      return false;
    }
    this.isRunning = false;
    this.activeSystem = null;
    return true;
  },
};

async function simulateUber() {
  while (simulationManager.isRunning && simulationManager.activeSystem === "uber") {
    try {
      const eventsPerSec = Math.floor(Math.random() * 100 + 50);
      const latency = Math.random() * 5;
      const availability = Math.random() * 10 + 90;
      const saturation = Math.random() * 100;

      metrics.uberEventsPerSecond.set(eventsPerSec);
      metrics.uberTripLatencySeconds.observe(latency);
      metrics.uberAvailabilityPercent.set(availability);
      metrics.uberSaturationPercent.set(saturation);
      metrics.uberEventsTotal.inc(eventsPerSec);

      await insertMonitoringEvent(
        "uber",
        "uber_events_per_second",
        eventsPerSec,
        availability > 95 ? "healthy" : "degraded"
      );

      await insertMonitoringEvent(
        "uber",
        "uber_trip_latency_seconds",
        latency,
        latency < 2 ? "healthy" : "degraded"
      );

      await insertMonitoringEvent(
        "uber",
        "uber_availability_percent",
        availability,
        availability > 95 ? "healthy" : "warning"
      );

      await insertMonitoringEvent(
        "uber",
        "uber_saturation_percent",
        saturation,
        saturation < 80 ? "healthy" : "warning"
      );
    } catch (error) {
      console.error("Error in Uber simulation:", error);
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}

async function simulateNetflix() {
  while (simulationManager.isRunning && simulationManager.activeSystem === "netflix") {
    try {
      const viewers = Math.floor(Math.random() * 5000000 + 1000000);
      const loadTime = Math.random() * 5;
      const failures = Math.floor(Math.random() * 50);
      const availability = Math.random() * 5 + 95;
      const errorRate = Math.random() * 5;
      const saturation = Math.random() * 100;

      metrics.netflixViewersCurrent.set(viewers);
      metrics.netflixContentLoadSeconds.observe(loadTime);
      metrics.netflixFailuresTotal.inc(failures);
      metrics.netflixAvailabilityPercent.set(availability);
      metrics.netflixErrorRatePercent.set(errorRate);
      metrics.netflixSaturationPercent.set(saturation);

      await insertMonitoringEvent(
        "netflix",
        "netflix_viewers_current",
        viewers,
        availability > 99 ? "healthy" : "warning"
      );

      await insertMonitoringEvent(
        "netflix",
        "netflix_content_load_seconds",
        loadTime,
        loadTime < 2 ? "healthy" : "degraded"
      );

      await insertMonitoringEvent(
        "netflix",
        "netflix_failures_total",
        failures,
        failures < 10 ? "healthy" : "warning"
      );

      await insertMonitoringEvent(
        "netflix",
        "netflix_availability_percent",
        availability,
        availability > 99 ? "healthy" : "warning"
      );

      await insertMonitoringEvent(
        "netflix",
        "netflix_error_rate_percent",
        errorRate,
        errorRate < 1 ? "healthy" : "warning"
      );

      await insertMonitoringEvent(
        "netflix",
        "netflix_saturation_percent",
        saturation,
        saturation < 80 ? "healthy" : "warning"
      );
    } catch (error) {
      console.error("Error in Netflix simulation:", error);
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}

export default simulationManager;
