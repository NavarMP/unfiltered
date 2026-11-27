import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Article from '@/models/Article';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const incrementView = searchParams.get('incrementView') === 'true';
    const conn = await dbConnect();

    if (!conn) {
      return NextResponse.json({
        article: {
          _id: id,
          title: id.replace(/-/g, ' '),
          slug: id,
          content: 'Database offline fallback.',
          category: 'religion',
          status: 'published',
          published: true,
          readingTime: 5,
        },
        isMock: true,
      });
    }

    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };

    let article = null;
    if (incrementView) {
      article = await Article.findOneAndUpdate(
        query,
        { $inc: { views: 1 } },
        { new: true }
      ).lean();
    } else {
      article = await Article.findOne(query).lean();
    }

    if (!article) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, article });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const conn = await dbConnect();

    if (!conn) {
      return NextResponse.json({ success: true, article: { _id: id, ...body }, isMock: true });
    }

    // Keep published in sync with status
    if (body.status) {
      body.published = body.status === 'published';
      if (body.status === 'published' && !body.publishedAt) {
        body.publishedAt = new Date();
      } else if (body.status === 'archived' && !body.archivedAt) {
        body.archivedAt = new Date();
      } else if (body.status === 'bin' && !body.deletedAt) {
        body.deletedAt = new Date();
      }
    } else if (typeof body.published === 'boolean') {
      body.status = body.published ? 'published' : 'draft';
    }

    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };
    const updated = await Article.findOneAndUpdate(query, body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, article: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const conn = await dbConnect();

    if (!conn) {
      return NextResponse.json({ success: true, isMock: true });
    }

    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };
    const updateOps: any = { $set: {} };

    if (body.status) {
      updateOps.$set.status = body.status;
      updateOps.$set.published = body.status === 'published';
      if (body.status === 'published') {
        updateOps.$set.publishedAt = new Date();
        updateOps.$unset = { deletedAt: '', archivedAt: '' };
      } else if (body.status === 'archived') {
        updateOps.$set.archivedAt = new Date();
        updateOps.$unset = { deletedAt: '' };
      } else if (body.status === 'bin') {
        updateOps.$set.deletedAt = new Date();
      } else if (body.status === 'draft') {
        updateOps.$unset = { deletedAt: '', archivedAt: '' };
      }
    }

    if (typeof body.isPinned === 'boolean') {
      updateOps.$set.isPinned = body.isPinned;
    }

    const updated = await Article.findOneAndUpdate(query, updateOps, { new: true });
    return NextResponse.json({ success: true, article: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
    }

    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const permanent = searchParams.get('permanent') === 'true';
    const conn = await dbConnect();

    if (!conn) {
      return NextResponse.json({ success: true, isMock: true });
    }

    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };
    const current = await Article.findOne(query);

    if (!current) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    // If permanent flag is passed or the item is already in bin, permanently delete it
    if (permanent || current.status === 'bin') {
      await Article.deleteOne(query);
      return NextResponse.json({
        success: true,
        action: 'deletedPermanent',
        message: 'Article permanently deleted',
      });
    }

    // Soft delete: move to bin
    current.status = 'bin';
    current.published = false;
    current.deletedAt = new Date();
    await current.save();

    return NextResponse.json({
      success: true,
      action: 'movedToBin',
      message: 'Article moved to Recycle Bin',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
