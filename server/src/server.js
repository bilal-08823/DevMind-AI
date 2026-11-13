import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

const startServer = async () => {
  try {
    // Attempt DB connection
    await connectDB();

    const server = app.listen(env.PORT, () => {
      console.log(`[DevMind AI Server] Running on http://localhost:${env.PORT} in ${env.NODE_ENV} mode`);
    });

    // Graceful shutdown handling
    const shutdown = async (signal) => {
      console.log(`[DevMind AI Server] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        console.log('[DevMind AI Server] Process terminated cleanly');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('[DevMind AI Server] Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
