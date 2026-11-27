import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Poster from '@/models/Poster';
import { parseQueryParams, getStatusCounts } from '@/lib/api/query-parser';

export async function GET(req: NextRequest) {
  try {
    const conn = await dbConnect();
    const { searchParams } = new URL(req.url);
    const isAdmin = searchParams.get('admin') === 'true';

    const { filter, sort, pagination, rawStatus } = parseQueryParams(req, {
      isAdmin,
      defaultLimit: 12,
      defaultSortField: 'createdAt',
    });

    if (!conn) {
      return NextResponse.json({
        posters: [],
        pagination: {
          total: 0,
          page: 1,
          limit: pagination.limit,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
        counts: { all: 0, published: 0, draft: 0, archived: 0, bin: 0 },
        isMock: true,
      });
    }

    const [posters, totalCount, counts] = await Promise.all([
      Poster.find(filter)
        .sort(sort)
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Poster.countDocuments(filter),
      getStatusCounts(Poster),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalCount / pagination.limit));

    return NextResponse.json({
      success: true,
      posters,
      pagination: {
        total: totalCount,
        page: pagination.page,
        limit: pagination.limit,
        totalPages,
        hasNextPage: pagination.page < totalPages,
        hasPrevPage: pagination.page > 1,
      },
      counts,
      activeStatus: rawStatus,
      isMock: false,
    });
  } catch (error: any) {
    console.error('Error querying posters:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to query posters' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
    }

    const conn = await dbConnect();
    const body = await req.json();

    if (!body.title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    if (!body.slug) {
      body.slug = body.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    if (!body.status) {
      body.status = body.published !== false ? 'published' : 'draft';
    } else {
      body.published = body.status === 'published';
    }

    if (!conn) {
      return NextResponse.json({
        success: true,
        poster: { _id: `poster-${Date.now()}`, ...body },
        isMock: true,
      });
    }

    // Check slug collision
    const existing = await Poster.findOne({ slug: body.slug });
    if (existing) {
      body.slug = `${body.slug}-${Date.now().toString().slice(-4)}`;
    }

    const poster = await Poster.create(body);
    return NextResponse.json({ success: true, poster });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
