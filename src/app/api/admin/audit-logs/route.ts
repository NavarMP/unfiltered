import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import AuditLog from '@/models/AuditLog';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const conn = await dbConnect();
    if (!conn) {
      return NextResponse.json({ logs: [] });
    }

    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(30).lean();
    return NextResponse.json({ logs });
  } catch (error: any) {
    return NextResponse.json({ logs: [] });
  }
}
