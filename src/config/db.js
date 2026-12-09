const mongoose = require('mongoose');
const { mongodbUri } = require('./env');

/**
 * Connect to MongoDB using Mongoose.
 */
async function connectDB() {
  const conn = await mongoose.connect(mongodbUri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
