const { app, ensureReady } = require('./app');
const { disconnectDatabase } = require('./config/db');

const PORT = Number(process.env.PORT || 5000);
let server = null;

async function startServer() {
  try {
    await ensureReady();

    server = app.listen(PORT, () => {
      console.log(`[TourVista] Backend server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[TourVista] Failed to start server:', error);
    process.exit(1);
  }
}

async function gracefulShutdown(signal) {
  console.log(`\n[TourVista] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

startServer();
