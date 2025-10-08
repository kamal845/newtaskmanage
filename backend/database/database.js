const mongoose = require('mongoose');
require('dotenv').config(); 
async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI ;
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });

    const connection = conn.connection;
    connection.on('error', (err) => {
      console.error('Mongo connection error:', err.message);
    });
    connection.once('open', () => {
      console.log('Mongo connected:', connection.host + ':' + connection.port, 'db:', connection.name);
    });
    return connection;
  } catch (err) {
    console.error('Failed to connect to MongoDB at', mongoUri, '- ensure MongoDB is running or set MONGODB_URI');
    throw err;
  }
}

module.exports = { connectDatabase };


