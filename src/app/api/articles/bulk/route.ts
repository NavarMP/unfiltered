import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Article from '@/models/Article';
import { executeBulkAction } from '@/lib/api/bulk-handler';
import { BulkActionRequest } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
    }

    const conn = await dbConnect();
    if (!conn) {
      return NextResponse.json({
        success: true,
        modifiedCount: 0,
        message: 'Database offline',
        isMock: true,
      });
    }

    const body = (await req.json()) as BulkActionRequest;
    const result = await executeBulkAction(Article, body);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error in articles bulk action:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Bulk operation failed' },
      { status: 500 }
    );
  }
}
