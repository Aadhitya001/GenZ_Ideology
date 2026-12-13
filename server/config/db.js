const mongoose = require('mongoose');
const { initMongoStore, initLocalStore } = require('./dataStore');

let connectPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/genz_ideology';

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    await initMongoStore();
    console.log('Factory seed check completed (MongoDB).');
  } catch (err) {
    const isLocalDefault = uri.includes('127.0.0.1') || uri.includes('localhost');
    if (!isLocalDefault) {
      throw err;
    }
    console.warn(`Local MongoDB at ${uri} unavailable (${err.message}).`);
    console.warn('Activating local JSON persistence store (server/.local-db.json) so the app runs seamlessly.');
    await initLocalStore();
    console.log('Local store initialized and seeded.');
  }
}

function ensureConnected() {
  if (!connectPromise) {
    connectPromise = connectDB().catch((err) => {
      connectPromise = null;
      throw err;
    });
  }
  return connectPromise;
}

module.exports = connectDB;
module.exports.ensureConnected = ensureConnected;
