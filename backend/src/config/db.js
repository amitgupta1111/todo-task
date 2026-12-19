const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI?.trim();

  if (!uri) {
    throw new Error(
      'MONGO_URI is missing in backend/.env. Please add your MongoDB connection string and restart the server.'
    );
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
