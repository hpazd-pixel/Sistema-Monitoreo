import express, { type Express } from "express";
import cors from "cors";
import { register } from "prom-client";
import simulationManager from "./simulator.js";
import { initializeDatabase, getEvents } from "./database.js";

const app: Express = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    simulation_running: simulationManager.isRunning,
    active_system: simulationManager.activeSystem,
  });
});

app.get("/systems", (req, res) => {
  res.json({
    systems: [
      {
        id: "uber",
        name: "Uber",
        description:
          "Monitoreo de viajes, latencia y saturacion.",
      },
      {
        id: "netflix",
        name: "Netflix",
        description:
          "Monitoreo de streaming, carga y errores.",
      },
    ],
  });
});

app.post("/simulate/start", async (req, res) => {
  const { system } = req.body;

  if (!system || (system !== "uber" && system !== "netflix")) {
    res.status(400).json({ error: "Invalid system" });
    return;
  }

  const started = await simulationManager.start(system);

  if (!started) {
    res.status(409).json({ detail: "Ya existe una simulacion activa." });
    return;
  }

  res.json({
    message: `Simulacion iniciada para ${system}.`,
    system,
  });
});

app.post("/simulate/stop", async (req, res) => {
  const stopped = await simulationManager.stop();
  res.json({
    message: stopped
      ? "Simulacion detenida."
      : "No habia simulacion activa.",
    stopped,
  });
});

app.get("/events", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 25;
    const events = await getEvents(limit);
    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

app.get("/metrics", async (req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
