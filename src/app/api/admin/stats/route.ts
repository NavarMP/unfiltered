import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Article from '@/models/Article';
import Poster from '@/models/Poster';
import { AdminStats } from '@/types';
import { getStatusCounts } from '@/lib/api/query-parser';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required.' }, { status: 401 });
    }

    const conn = await dbConnect();

    if (!conn) {
      const mockStats: AdminStats = {
        totalArticles: 0,
        publishedArticles: 0,
        draftArticles: 0,
        archivedArticles: 0,
        binArticles: 0,
        totalPosters: 0,
        publishedPosters: 0,
        draftPosters: 0,
        archivedPosters: 0,
        binPosters: 0,
        totalWords: 0,
        dbStatus: 'disconnected',
      };
      return NextResponse.json(mockStats);
    }

    const [articleCounts, posterCounts, allArticles] = await Promise.all([
      getStatusCounts(Article),
      getStatusCounts(Poster),
      Article.find({ status: { $ne: 'bin' } }, 'content').lean(),
    ]);

    const totalWords = allArticles.reduce((acc, curr) => {
      const words = (curr.content || '').split(/\s+/).filter(Boolean).length;
      return acc + words;
    }, 0);

    const stats: AdminStats = {
      totalArticles: articleCounts.all,
      publishedArticles: articleCounts.published,
      draftArticles: articleCounts.draft,
      archivedArticles: articleCounts.archived,
      binArticles: articleCounts.bin,
      totalPosters: posterCounts.all,
      publishedPosters: posterCounts.published,
      draftPosters: posterCounts.draft,
      archivedPosters: posterCounts.archived,
      binPosters: posterCounts.bin,
      totalWords,
      dbStatus: 'connected',
    };

    return NextResponse.json(stats);
  } catch (error: any) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch admin stats' },
      { status: 500 }
    );
  }
}
