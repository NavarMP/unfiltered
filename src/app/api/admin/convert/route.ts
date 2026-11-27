import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { convertUploadedFile } from '@/lib/converter';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const preferredType = (formData.get('type') as 'article' | 'poster') || undefined;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await convertUploadedFile(
      buffer,
      file.name,
      file.type,
      preferredType
    );

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error: any) {
    console.error('File conversion error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to convert file' },
      { status: 500 }
    );
  }
}
