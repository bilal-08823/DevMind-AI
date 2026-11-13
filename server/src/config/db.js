import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;
let mongoServerInstance = null;

export const connectDB = async (uri = env.MONGODB_URI) => {
  if (isConnected) {
    return mongoose.connection;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
      autoIndex: true,
    });

    isConnected = !!conn.connections[0].readyState;
    console.log(`[MongoDB] Connected to database: ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error('[MongoDB] Connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Disconnected from database');
      isConnected = false;
    });

    return conn;
  } catch (error) {
    if (env.NODE_ENV === 'development') {
      console.warn(`[MongoDB] Local MongoDB connection failed: ${error.message}`);
      console.log('[MongoDB] Starting embedded in-memory MongoDB for local development...');
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongoServerInstance = await MongoMemoryServer.create();
        const memUri = mongoServerInstance.getUri();
        const conn = await mongoose.connect(memUri);
        isConnected = !!conn.connections[0].readyState;
        console.log(`[MongoDB] Connected to embedded in-memory database: ${memUri}`);
        return conn;
      } catch (memError) {
        console.error('[MongoDB] Failed to start embedded in-memory MongoDB:', memError.message);
      }
    }

    console.error(`[MongoDB] Failed to connect: ${error.message}`);
    throw error;
  }
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
    console.log('[MongoDB] Connection closed');
  }
  if (mongoServerInstance) {
    await mongoServerInstance.stop();
    mongoServerInstance = null;
  }
};
