const mongoose = require('mongoose');

let mongoConnected = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI && process.env.MONGODB_URI.trim();
  if (!uri) {
    console.log('[DB] MONGODB_URI not configured. Running in local JSON fallback mode.');
    mongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    mongoConnected = true;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.name}`);
    return true;
  } catch (err) {
    mongoConnected = false;
    console.warn(`[DB] MongoDB connection failed (${err.message}). Falling back to local JSON storage.`);
    return false;
  }
}

function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

function getStorageMode() {
  return isMongoConnected() ? 'mongodb' : 'json-fallback';
}

module.exports = {
  connectDB,
  isMongoConnected,
  getStorageMode,
};
