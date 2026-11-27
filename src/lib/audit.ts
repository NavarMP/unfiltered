import dbConnect from '@/lib/mongodb';
import AuditLog, { AuditAction } from '@/models/AuditLog';

export interface LogAuditParams {
  action: AuditAction;
  identifier: string;
  userId?: any;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

export async function logAudit(params: LogAuditParams): Promise<void> {
  try {
    const conn = await dbConnect();
    if (!conn) return;

    await AuditLog.create({
      action: params.action,
      identifier: params.identifier,
      userId: params.userId,
      ipAddress: params.ipAddress || 'unknown',
      userAgent: params.userAgent,
      metadata: params.metadata,
    });
  } catch (error) {
    console.warn('Audit logging failed silently:', error);
  }
}
