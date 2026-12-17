const mongoose = require('mongoose');
const { initMongoStore, initLocalStore } = require('./dataStore');

let connectPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const envUri = (process.env.MONGO_URI || process.env.MONGODB_URI || '').trim();
  const uri = envUri || 'mongodb://127.0.0.1:27017/genz_ideology';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      maxPoolSize: 20,
      minPoolSize: 2
    });
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    await initMongoStore();
    console.log('Factory seed check completed (MongoDB).');
  } catch (err) {
    const isLocalDefault = uri.includes('127.0.0.1') || uri.includes('localhost');
    if (process.env.VERCEL) {
      if (!isLocalDefault) {
        throw err;
      }
      console.error(
        'CRITICAL: MONGO_URI is not configured in Vercel Environment Variables! Falling back to ephemeral /tmp JSON — data will NOT persist across serverless requests.'
      );
    } else if (!isLocalDefault) {
      console.warn(`MongoDB Atlas unavailable on current network (${err.message}).`);
      console.warn('Activating local JSON persistence store (server/.local-db.json) so local dev stays online.');
      await initLocalStore();
      console.log('Local store initialized and seeded.');
      return;
    }
    console.warn(`Local MongoDB at ${uri} unavailable (${err.message}).`);
    console.warn('Activating local JSON persistence store (server/.local-db.json) so the app runs seamlessly.');
    await initLocalStore();
    console.log('Local store initialized and seeded.');
  }
}

function ensureConnected() {
  const { getMode } = require('./dataStore');
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve();
  }
  if (connectPromise && mongoose.connection.readyState === 2) {
    return connectPromise;
  }
  if (getMode() === 'local' && !process.env.MONGO_URI && !process.env.MONGODB_URI) {
    return connectPromise || Promise.resolve();
  }
  connectPromise = connectDB().catch((err) => {
    connectPromise = null;
    throw err;
  });
  return connectPromise;
}

module.exports = connectDB;
module.exports.ensureConnected = ensureConnected;
