import { NextRequest } from 'next/server';
import { ContentStatus } from '@/types';

export interface ParsedQueryParams {
  filter: Record<string, any>;
  sort: Record<string, 1 | -1>;
  pagination: {
    page: number;
    limit: number;
    skip: number;
  };
  rawStatus: string;
}

/**
 * Parses request URL search parameters into structured Mongoose filters,
 * sort configurations, and pagination limits.
 */
export function parseQueryParams(
  req: NextRequest,
  options: {
    isAdmin?: boolean;
    defaultLimit?: number;
    defaultSortField?: string;
  } = {}
): ParsedQueryParams {
  const { searchParams } = new URL(req.url);
  const { isAdmin = false, defaultLimit = 10, defaultSortField = 'createdAt' } = options;

  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || `${defaultLimit}`, 10)));
  const skip = (page - 1) * limit;

  const search = searchParams.get('search')?.trim() || '';
  const category = searchParams.get('category')?.trim() || '';
  const tagsParam = searchParams.get('tags')?.trim() || '';
  const statusParam = (searchParams.get('status')?.trim() || (isAdmin ? 'all' : 'published')) as
    | ContentStatus
    | 'all';
  const sortField = searchParams.get('sort')?.trim() || defaultSortField;
  const sortOrder = searchParams.get('order')?.toLowerCase() === 'asc' ? 1 : -1;
  const dateFrom = searchParams.get('dateFrom')?.trim();
  const dateTo = searchParams.get('dateTo')?.trim();

  const filter: Record<string, any> = {};

  // Status Filtering
  if (!isAdmin) {
    // Public queries can ONLY ever see published records
    filter.status = 'published';
  } else {
    // Admin queries
    if (statusParam === 'bin') {
      filter.status = 'bin';
    } else if (statusParam === 'all') {
      // Exclude bin by default in "All" view so deleted items don't clutter active views
      filter.status = { $ne: 'bin' };
    } else if (statusParam) {
      filter.status = statusParam;
    }
  }

  // Category Filtering
  if (category && category !== 'all') {
    const categories = category.split(',').map((c) => c.trim()).filter(Boolean);
    if (categories.length === 1) {
      filter.category = categories[0];
    } else if (categories.length > 1) {
      filter.category = { $in: categories };
    }
  }

  // Tags Filtering
  if (tagsParam) {
    const tags = tagsParam.split(',').map((t) => t.trim()).filter(Boolean);
    if (tags.length > 0) {
      filter.tags = { $in: tags.map((t) => new RegExp(`^${t}$`, 'i')) };
    }
  }

  // Date Range Filtering
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) {
      filter.createdAt.$gte = new Date(dateFrom);
    }
    if (dateTo) {
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = toDate;
    }
  }

  // Search Filter
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: { $regex: regex } },
      { excerpt: { $regex: regex } },
      { description: { $regex: regex } },
      { tags: { $in: [regex] } },
    ];
  }

  // Sorting
  const sort: Record<string, 1 | -1> = {};
  // Always prioritize pinned items first if present in schema
  sort.isPinned = -1;
  sort[sortField] = sortOrder;
  if (sortField !== 'createdAt') {
    sort.createdAt = -1; // deterministic fallback tiebreaker
  }

  return {
    filter,
    sort,
    pagination: {
      page,
      limit,
      skip,
    },
    rawStatus: statusParam,
  };
}

/**
 * Computes status counts across an entire Mongoose collection
 * to populate active admin badge counters.
 */
export async function getStatusCounts(
  model: any,
  baseFilter: Record<string, any> = {}
): Promise<{
  all: number;
  published: number;
  draft: number;
  archived: number;
  bin: number;
}> {
  // Strip status and search from base filter for counts
  const countFilter = { ...baseFilter };
  delete countFilter.status;

  const results = await model.aggregate([
    { $match: countFilter },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = {
    all: 0,
    published: 0,
    draft: 0,
    archived: 0,
    bin: 0,
  };

  results.forEach((item: { _id: string; count: number }) => {
    if (item._id in counts) {
      (counts as any)[item._id] = item.count;
    }
  });

  // "all" counts everything except items in the bin
  counts.all = counts.published + counts.draft + counts.archived;

  return counts;
}
