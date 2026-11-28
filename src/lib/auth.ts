import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import dbConnect, { getDbConnectionInfo } from '@/lib/mongodb';
import User from '@/models/User';
import { isRateLimited, recordRateLimitAttempt } from '@/lib/rate-limiter';
import { logAudit } from '@/lib/audit';

// Strict NextAuth secret enforcement
const secret =
  process.env.NEXTAUTH_SECRET ||
  process.env.BETTER_AUTH_SECRET ||
  process.env.AUTH_SECRET;

const isBuildTime =
  process.env.NEXT_PHASE === 'phase-production-build' ||
  process.env.npm_lifecycle_event === 'build';

if (!secret || secret.length < 32) {
  if (process.env.NODE_ENV === 'production' && !isBuildTime) {
    throw new Error('FATAL SECURITY ERROR: NEXTAUTH_SECRET must be set and at least 32 characters long in production.');
  } else {
    console.warn(
      '\x1b[33m%s\x1b[0m',
      '[SECURITY NOTICE] NEXTAUTH_SECRET is not set or shorter than 32 chars. Generate a strong secret via: openssl rand -base64 32'
    );
  }
}

// Dummy hash used to mitigate timing attacks during nonexistent user lookups
const DUMMY_TIMING_HASH = '$2a$12$e80yqHwJ24Bf911jH/9MSuZqX5v2sYQzEkmG9Jt6i6w4cW2r8fG.K';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Dynamic Database Authentication',
      credentials: {
        username: { label: 'Username or Email', type: 'text', placeholder: 'admin' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        const identifier = credentials?.username?.trim().toLowerCase();
        const password = credentials?.password;

        if (!identifier || !password) {
          throw new Error('Username/Email and password are required.');
        }

        // Extract client IP address for brute-force defense
        const forwarded = req?.headers?.['x-forwarded-for'];
        const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0] : '127.0.0.1').trim();

        // 1. Check IP-based rate limiting (Max 5 attempts / 10 minutes in production)
        if (process.env.NODE_ENV === 'production') {
          const rateLimit = await isRateLimited(`login-ip-${ip}`, 5);
          if (!rateLimit.allowed) {
            await logAudit({
              action: 'SECURITY_ALERT',
              identifier,
              ipAddress: ip,
              metadata: { reason: 'Rate limit exceeded on login endpoint' },
            });
            throw new Error(`Too many failed login attempts from this IP. Please wait ${rateLimit.resetInSeconds} seconds.`);
          }
        }

        // 2. Connect to database with fail-fast handling
        const conn = await dbConnect();
        if (!conn) {
          const dbInfo = getDbConnectionInfo();
          const detail = dbInfo.lastError?.message ? ` (${dbInfo.lastError.message})` : '';
          throw new Error(`Database connection offline${detail}. Unable to authenticate administrator.`);
        }

        // Check if database is freshly deployed with 0 users
        const totalAdmins = await User.countDocuments();
        if (totalAdmins === 0) {
          throw new Error("No administrators registered in MongoDB. Run 'npm run admin seed' or 'npm run admin create' in the server console.");
        }

        // 3. Query User by username or email (explicitly selecting passwordHash)
        const user = await User.findOne({
          $or: [{ username: identifier }, { email: identifier }],
        }).select('+passwordHash');

        // Timing Attack Mitigation: execute identical bcrypt work even if user does not exist
        if (!user) {
          await bcrypt.compare(password, DUMMY_TIMING_HASH);
          await recordRateLimitAttempt(`login-ip-${ip}`, 600);
          await logAudit({
            action: 'LOGIN_FAILED',
            identifier,
            ipAddress: ip,
            metadata: { reason: 'User not found' },
          });
          throw new Error('Invalid username or password.');
        }

        // 4. Check Account Lockout (production only)
        if (process.env.NODE_ENV === 'production' && user.isLocked()) {
          const remainingMinutes = Math.ceil((user.lockUntil!.getTime() - Date.now()) / 60000);
          await logAudit({
            action: 'ACCOUNT_LOCKED',
            identifier,
            userId: user._id,
            ipAddress: ip,
            metadata: { lockDurationMinutes: remainingMinutes },
          });
          throw new Error(`Account temporarily locked after 5 failed attempts. Please retry in ${remainingMinutes} minutes.`);
        }

        // 5. Check if suspended
        if (user.status === 'suspended') {
          throw new Error('This account has been suspended by an administrator.');
        }

        // 6. Verify password hash using constant-time comparison
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
          await user.handleFailedLogin();
          await recordRateLimitAttempt(`login-ip-${ip}`, 600);
          await logAudit({
            action: 'LOGIN_FAILED',
            identifier,
            userId: user._id,
            ipAddress: ip,
            metadata: { attempts: user.failedLoginAttempts + 1 },
          });

          if (process.env.NODE_ENV === 'production' && user.failedLoginAttempts + 1 >= 5) {
            throw new Error('Account temporarily locked due to 5 failed attempts. Please retry in 15 minutes.');
          }

          throw new Error('Invalid username or password.');
        }

        // 7. Successful login
        await user.handleSuccessfulLogin(ip);
        await logAudit({
          action: 'LOGIN_SUCCESS',
          identifier: user.username,
          userId: user._id,
          ipAddress: ip,
        });

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role || 'admin';
        token.userId = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role || 'admin';
        (session.user as any).id = token.userId;
      }
      return session;
    },
  },
  secret: secret || 'temporary-build-time-secret-key-32-characters-minimum',
};
