const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI when configured, or fall back to an
 * embedded MongoDB instance persisted locally under backend/data/mongodb.
 */
async function connectDatabase() {
  const configuredUri = (process.env.MONGO_URI || '').trim();

  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`[DB] Connected to configured MongoDB: ${mongoose.connection.host}`);
      return { mode: 'external', uri: configuredUri };
    } catch (error) {
      console.warn(`[DB] Configured MONGO_URI failed (${error.message}). Falling back to embedded MongoDB.`);
    }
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
