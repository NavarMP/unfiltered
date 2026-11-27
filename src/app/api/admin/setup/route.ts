import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { logAudit } from '@/lib/audit';

export async function GET() {
  try {
    const conn = await dbConnect();
    if (!conn) {
      return NextResponse.json({
        setupAllowed: false,
        error: 'Database connection offline',
      }, { status: 503 });
    }

    const count = await User.countDocuments();
    return NextResponse.json({
      setupAllowed: count === 0,
      adminCount: count,
    });
  } catch (error: any) {
    return NextResponse.json({ setupAllowed: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const conn = await dbConnect();
    if (!conn) {
      return NextResponse.json({ error: 'Database is offline' }, { status: 503 });
    }

    // Security Gate: Disallow setup if any admin exists
    const existingCount = await User.countDocuments();
    if (existingCount > 0) {
      return NextResponse.json(
        { error: 'Setup is closed. An administrator account is already established.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, username, email, password } = body;

    if (!name || !username || !email || !password) {
      return NextResponse.json(
        { error: 'All fields (name, username, email, password) are required.' },
        { status: 400 }
      );
    }

    // Password strength verification
    if (password.length < 10) {
      return NextResponse.json(
        { error: 'Password must be at least 10 characters long.' },
        { status: 400 }
      );
    }

    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    // Hash password with salt rounds 12
    const passwordHash = await User.hashPassword(password);

    const user = await User.create({
      name: name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      passwordHash,
      role: 'superadmin',
      status: 'active',
    });

    const forwarded = req.headers.get('x-forwarded-for') || '127.0.0.1';
    await logAudit({
      action: 'USER_CREATED',
      identifier: cleanUsername,
      userId: user._id,
      ipAddress: forwarded.split(',')[0].trim(),
      metadata: { role: 'superadmin', method: 'initial_setup_wizard' },
    });

    return NextResponse.json({
      success: true,
      message: 'Superadmin account created successfully.',
    });
  } catch (error: any) {
    console.error('Setup error:', error);
    return NextResponse.json({ error: error.message || 'Failed to initialize administrator.' }, { status: 500 });
  }
}
