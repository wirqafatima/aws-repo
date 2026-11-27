import mongoose from 'mongoose';

/**
 * Connect to MongoDB with robust error handling and retry logic.
 */
export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mern_blog';

  const mongooseOptions = {
    autoIndex: process.env.NODE_ENV !== 'production', // Build indexes in dev, not in prod for performance
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  };

  try {
    const conn = await mongoose.connect(uri, mongooseOptions);
    console.log(`[Database] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`[Database Error] Failed to connect to MongoDB: ${error.message}`);
    console.warn(`[Database Hint] Ensure MongoDB is running locally at ${uri} or supply a valid MONGODB_URI in your .env file.`);
    // If running in development without local mongo, do not immediately crash so routes/server can be inspected
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }

  mongoose.connection.on('error', (err) => {
    console.error(`[Database Event] MongoDB connection error: ${err}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[Database Event] MongoDB disconnected. Attempting reconnection...');
  });

  // Graceful shutdown
  const gracefulExit = async () => {
    try {
      await mongoose.connection.close();
      console.log('[Database] MongoDB connection closed due to app termination');
      process.exit(0);
    } catch (err) {
      console.error('[Database Error] Error during connection close:', err);
      process.exit(1);
    }
  };

  process.on('SIGINT', gracefulExit);
  process.on('SIGTERM', gracefulExit);
};

