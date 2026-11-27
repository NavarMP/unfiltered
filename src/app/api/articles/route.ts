import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Article from '@/models/Article';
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
        articles: [],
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

    const [articles, totalCount, counts] = await Promise.all([
      Article.find(filter)
        .sort(sort)
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Article.countDocuments(filter),
      getStatusCounts(Article),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalCount / pagination.limit));

    return NextResponse.json({
      success: true,
      articles,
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
    console.error('Error querying articles:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to query articles' },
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

    if (!body.title || !body.content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    // Auto-generate slug if not provided
    if (!body.slug) {
      body.slug = body.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    // Default status handling
    if (!body.status) {
      body.status = body.published ? 'published' : 'draft';
    } else {
      body.published = body.status === 'published';
    }

    if (!conn) {
      const created = {
        _id: `mock-${Date.now()}`,
        ...body,
        createdAt: new Date().toISOString(),
      };
      return NextResponse.json({ success: true, article: created, isMock: true });
    }

    // Handle slug collision
    const existing = await Article.findOne({ slug: body.slug });
    if (existing) {
      body.slug = `${body.slug}-${Date.now().toString().slice(-4)}`;
    }

    const article = await Article.create(body);
    return NextResponse.json({ success: true, article });
  } catch (error: any) {
    console.error('Error creating article:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to create article' },
      { status: 500 }
    );
  }
}
