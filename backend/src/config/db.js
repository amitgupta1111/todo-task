const mongoose = require('mongoose');

let cachedPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    throw new Error(
      'MONGO_URI is missing in environment variables. Please add your MongoDB connection string.'
    );
  }

  if (!cachedPromise) {
    cachedPromise = mongoose.connect(uri, {
      bufferCommands: false,
    }).catch((err) => {
      cachedPromise = null;
      throw err;
    });
  }

  const conn = await cachedPromise;
  return conn;
}

module.exports = connectDB;
