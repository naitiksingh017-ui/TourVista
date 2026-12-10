const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI when configured, or fall back to an
 * embedded MongoDB instance persisted locally under backend/data/mongodb.
 */
async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return { mode: 'existing', uri: 'cached' };
  }

  const configuredUri = (process.env.MONGO_URI || process.env.MONGODB_URI || '').trim();

  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`[DB] Connected to configured MongoDB: ${mongoose.connection.host}`);
      return { mode: 'external', uri: configuredUri };
    } catch (error) {
      if (process.env.VERCEL) {
        throw new Error(`Failed to connect to MONGO_URI on Vercel: ${error.message}`);
      }
      console.warn(`[DB] Configured MONGO_URI failed (${error.message}). Falling back to embedded MongoDB.`);
    }
  }

  if (process.env.VERCEL) {
    throw new Error(
      'MONGO_URI (or MONGODB_URI) environment variable is required when deploying TourVista on Vercel serverless functions.'
    );
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  const dbPath = path.join(__dirname, '..', 'data', 'mongodb');
  fs.mkdirSync(dbPath, { recursive: true });

  try {
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'tourvista',
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });
  } catch (persistErr) {
    console.warn(`[DB] Persistent wiredTiger startup failed (${persistErr.message}). Starting ephemeral MongoDB.`);
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'tourvista',
      },
    });
  }

  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  console.log(`[DB] Connected to embedded MongoDB instance (${uri})`);
  return { mode: 'embedded', uri };
}

/**
 * Gracefully close Mongoose and embedded MongoDB instance on shutdown.
 */
async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDatabase, disconnectDatabase };
