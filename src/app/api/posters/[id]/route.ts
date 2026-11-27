import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Poster from '@/models/Poster';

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
        poster: {
          _id: id,
          title: id.replace(/-/g, ' '),
          slug: id,
          description: 'A dynamic creative poster experience.',
          theme: {
            bgGradient: 'from-emerald-500/20 to-teal-500/20',
            accentColor: '#10b981',
            fontStyle: 'display',
          },
          interactiveConfig: {
            particlesCount: 30,
            tiltStrength: 40,
            enable3D: true,
          },
          status: 'published',
          published: true,
        },
        isMock: true,
      });
    }

    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };

    let poster = null;
    if (incrementView) {
      poster = await Poster.findOneAndUpdate(
        query,
        { $inc: { views: 1 } },
        { new: true }
      ).lean();
    } else {
      poster = await Poster.findOne(query).lean();
    }

    if (!poster) {
      return NextResponse.json({ error: 'Poster not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, poster });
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
      return NextResponse.json({ success: true, poster: { _id: id, ...body }, isMock: true });
    }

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
    const updated = await Poster.findOneAndUpdate(query, body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Poster not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, poster: updated });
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

    const updated = await Poster.findOneAndUpdate(query, updateOps, { new: true });
    return NextResponse.json({ success: true, poster: updated });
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
    const current = await Poster.findOne(query);

    if (!current) {
      return NextResponse.json({ error: 'Poster not found' }, { status: 404 });
    }

    if (permanent || current.status === 'bin') {
      await Poster.deleteOne(query);
      return NextResponse.json({
        success: true,
        action: 'deletedPermanent',
        message: 'Poster permanently deleted',
      });
    }

    current.status = 'bin';
    current.published = false;
    current.deletedAt = new Date();
    await current.save();

    return NextResponse.json({
      success: true,
      action: 'movedToBin',
      message: 'Poster moved to Recycle Bin',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
