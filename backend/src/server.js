import app from './app.js';
import { verifyDatabaseConnection } from './config/db.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    await verifyDatabaseConnection();
    console.log(
      `[db] Connected to MySQL database '${env.db.database}' on ${env.db.host}:${env.db.port}`
    );

    app.listen(env.port, () => {
      console.log(
        `[server] Solstice backend running on http://localhost:${env.port} (${env.nodeEnv})`
      );
    });
  } catch (err) {
    console.error('[startup] Failed to start backend:', err.message);
    process.exit(1);
  }
}

startServer();
