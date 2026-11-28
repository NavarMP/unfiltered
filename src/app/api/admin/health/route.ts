import { NextResponse } from 'next/server';
import dbConnect, { getDbConnectionInfo } from '@/lib/mongodb';
import mongoose from 'mongoose';

export async function GET() {
  const start = Date.now();
  try {
    const conn = await dbConnect();
    const latencyMs = Date.now() - start;

    if (!conn) {
      const info = getDbConnectionInfo();
      return NextResponse.json(
        {
          ok: false,
          status: 'disconnected',
          latencyMs,
          connectionInfo: info,
          error: info.lastError?.message || 'Database connection could not be established',
        },
        { status: 503 }
      );
    }

    // Ping the active database
    await mongoose.connection.db?.admin().ping();
    const dbName = mongoose.connection.name;
    const collections = await mongoose.connection.db?.listCollections().toArray();

    return NextResponse.json({
      ok: true,
      status: 'connected',
      latencyMs,
      database: dbName,
      collections: collections?.map((c) => c.name) || [],
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        ok: false,
        status: 'error',
        latencyMs: Date.now() - start,
        error: error?.message || 'Unexpected database error',
      },
      { status: 500 }
    );
  }
}
