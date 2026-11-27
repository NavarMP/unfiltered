import { Model } from 'mongoose';
import { BulkActionRequest, BulkActionResponse } from '@/types';

/**
 * Shared executor for bulk operations across articles and posters
 */
export async function executeBulkAction<T>(
  model: Model<T>,
  request: BulkActionRequest
): Promise<BulkActionResponse> {
  const { action, ids, payload } = request;

  if (!Array.isArray(ids) || ids.length === 0) {
    return {
      success: false,
      modifiedCount: 0,
      message: 'No item IDs provided for bulk action',
    };
  }

  const query = { _id: { $in: ids } };

  switch (action) {
    case 'publish': {
      const res = await model.updateMany(query, {
        $set: {
          status: 'published',
          published: true,
          publishedAt: new Date(),
        },
        $unset: {
          archivedAt: '',
          deletedAt: '',
        },
      });
      return {
        success: true,
        modifiedCount: res.modifiedCount,
        message: `Successfully published ${res.modifiedCount} item(s)`,
      };
    }

    case 'unpublish': {
      const res = await model.updateMany(query, {
        $set: {
          status: 'draft',
          published: false,
        },
      });
      return {
        success: true,
        modifiedCount: res.modifiedCount,
        message: `Moved ${res.modifiedCount} item(s) to Draft`,
      };
    }

    case 'archive': {
      const res = await model.updateMany(query, {
        $set: {
          status: 'archived',
          published: false,
          archivedAt: new Date(),
        },
        $unset: {
          deletedAt: '',
        },
      });
      return {
        success: true,
        modifiedCount: res.modifiedCount,
        message: `Successfully archived ${res.modifiedCount} item(s)`,
      };
    }

    case 'unarchive': {
      const res = await model.updateMany(query, {
        $set: {
          status: 'draft',
          published: false,
        },
        $unset: {
          archivedAt: '',
        },
      });
      return {
        success: true,
        modifiedCount: res.modifiedCount,
        message: `Unarchived ${res.modifiedCount} item(s) to Draft`,
      };
    }

    case 'bin': {
      const res = await model.updateMany(query, {
        $set: {
          status: 'bin',
          published: false,
          deletedAt: new Date(),
        },
      });
      return {
        success: true,
        modifiedCount: res.modifiedCount,
        message: `Moved ${res.modifiedCount} item(s) to Recycle Bin`,
      };
    }

    case 'restore': {
      const res = await model.updateMany(query, {
        $set: {
          status: 'draft',
          published: false,
        },
        $unset: {
          deletedAt: '',
        },
      });
      return {
        success: true,
        modifiedCount: res.modifiedCount,
        message: `Restored ${res.modifiedCount} item(s) from Recycle Bin`,
      };
    }

    case 'deletePermanent': {
      const res = await model.deleteMany(query);
      return {
        success: true,
        modifiedCount: res.deletedCount || 0,
        message: `Permanently deleted ${res.deletedCount || 0} item(s)`,
      };
    }

    case 'setCategory': {
      if (!payload?.category) {
        return {
          success: false,
          modifiedCount: 0,
          message: 'Category payload is required for setCategory action',
        };
      }
      const res = await model.updateMany(query, {
        $set: { category: payload.category },
      });
      return {
        success: true,
        modifiedCount: res.modifiedCount,
        message: `Updated category for ${res.modifiedCount} item(s)`,
      };
    }

    case 'pin': {
      const res = await model.updateMany(query, {
        $set: { isPinned: true },
      });
      return {
        success: true,
        modifiedCount: res.modifiedCount,
        message: `Pinned ${res.modifiedCount} item(s)`,
      };
    }

    case 'unpin': {
      const res = await model.updateMany(query, {
        $set: { isPinned: false },
      });
      return {
        success: true,
        modifiedCount: res.modifiedCount,
        message: `Unpinned ${res.modifiedCount} item(s)`,
      };
    }

    default:
      return {
        success: false,
        modifiedCount: 0,
        message: `Unsupported bulk action: ${action}`,
      };
  }
}
