import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose | null> | null;
  lastError: { message: string; timestamp: Date } | null;
}

let cached: MongooseCache = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = {
    conn: null,
    promise: null,
    lastError: null,
  };
}

/**
 * Connect to MongoDB with fast timeout, connection pooling, and readyState validation.
 */
async function dbConnect(): Promise<typeof mongoose | null> {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    console.warn('[MongoDB] MONGODB_URI is not set in environment.');
    cached.lastError = {
      message: 'MONGODB_URI environment variable is not defined',
      timestamp: new Date(),
    };
    return null;
  }

  // 1. If connection already open and ready, return it immediately
  if (mongoose.connection.readyState === 1) {
    cached.conn = mongoose;
    return mongoose;
  }

  // 2. If already connecting, await ongoing promise
  if (cached.promise && (mongoose.connection.readyState as number) === 2) {
    try {
      cached.conn = await cached.promise;
      if (cached.conn && (mongoose.connection.readyState as number) === 1) {
        return cached.conn;
      }
    } catch {
      cached.promise = null;
    }
  }

  // 3. Configure robust options: fail fast in 5s instead of hanging for 30s
  const opts: mongoose.ConnectOptions = {
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000, // 5s fail-fast timeout (prevents 30s UI freeze)
    connectTimeoutMS: 10000,        // 10s TCP handshake timeout
    socketTimeoutMS: 45000,         // 45s socket idle timeout
    maxPoolSize: 10,                // Maintain pool of up to 10 connections
    minPoolSize: 1,                 // Keep at least 1 warm connection
    family: 4,                      // Prefer IPv4 to avoid macOS IPv6 DNS SRV delays
  };

  cached.promise = mongoose
    .connect(MONGODB_URI, opts)
    .then((m) => {
      cached.lastError = null;
      return m;
    })
    .catch((err) => {
      const errorMsg = err?.message || 'MongoDB connection failed';
      console.error('[MongoDB] Connection error:', errorMsg);
      cached.lastError = { message: errorMsg, timestamp: new Date() };
      cached.promise = null;
      cached.conn = null;
      return null;
    });

  try {
    cached.conn = await cached.promise;
  } catch (e: any) {
    cached.lastError = {
      message: e?.message || 'Unexpected connection exception',
      timestamp: new Date(),
    };
    cached.promise = null;
    cached.conn = null;
    return null;
  }

  return cached.conn;
}

/**
 * Returns diagnostic details about the current MongoDB connection
 */
export function getDbConnectionInfo() {
  const readyState = mongoose.connection.readyState;
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return {
    readyState,
    status: states[readyState] || 'unknown',
    isConnected: readyState === 1,
    databaseName: mongoose.connection.name || null,
    host: mongoose.connection.host || null,
    lastError: cached?.lastError || null,
  };
}

export default dbConnect;
