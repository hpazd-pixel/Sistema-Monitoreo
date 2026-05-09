import pkg from "pg";
const { Pool } = pkg;

const databaseUrl =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@postgres:5432/monitoring_db";

export const pool = new Pool({
  connectionString: databaseUrl,
});

export async function initializeDatabase() {
  let retries = 5;
  let lastError: any;

  while (retries > 0) {
    try {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS monitoring_events (
            id SERIAL PRIMARY KEY,
            system_name VARCHAR(50) NOT NULL,
            metric_name VARCHAR(100) NOT NULL,
            metric_value FLOAT NOT NULL,
            status VARCHAR(30) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );
          
          CREATE INDEX IF NOT EXISTS idx_system_name ON monitoring_events(system_name);
          CREATE INDEX IF NOT EXISTS idx_metric_name ON monitoring_events(metric_name);
          CREATE INDEX IF NOT EXISTS idx_status ON monitoring_events(status);
          CREATE INDEX IF NOT EXISTS idx_created_at ON monitoring_events(created_at);
        `);
        console.log("Database initialized successfully");
      } finally {
        client.release();
      }
      return;
    } catch (error) {
      lastError = error;
      retries--;
      if (retries > 0) {
        console.log(`Database connection failed, retrying in 2s... (${retries} retries left)`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  }
  
  throw new Error(`Failed to connect to database after 5 retries: ${lastError}`);
}

export async function insertMonitoringEvent(
  systemName: string,
  metricName: string,
  metricValue: number,
  status: string
) {
  const result = await pool.query(
    `INSERT INTO monitoring_events (system_name, metric_name, metric_value, status, created_at)
     VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
     RETURNING *`,
    [systemName, metricName, metricValue, status]
  );
  return result.rows[0];
}

export async function getEvents(limit: number = 25) {
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const result = await pool.query(
    `SELECT id, system_name, metric_name, metric_value, status, created_at
     FROM monitoring_events
     ORDER BY created_at DESC, id DESC
     LIMIT $1`,
    [safeLimit]
  );
  return result.rows.map((row: any) => ({
    ...row,
    created_at: row.created_at.toISOString(),
  }));
}
