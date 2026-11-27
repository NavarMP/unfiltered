import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import AboutProfile from '@/models/AboutProfile';

export async function GET() {
  try {
    const conn = await dbConnect();
    if (!conn) {
      return NextResponse.json({
        profile: {
          fullName: 'Muhammed Navar',
          headline: 'Senior Full-Stack Developer & Creative Designer',
          bio: 'Architecting resilient digital platforms and contemplative software interfaces.',
          email: 'navarmp@gmail.com',
          location: 'Kerala, India',
          socialLinks: { github: 'https://github.com/navarmp' },
          skills: [],
          milestones: [],
        },
        isMock: true,
      });
    }

    let profile = await AboutProfile.findOne().lean();
    if (!profile) {
      profile = await AboutProfile.create({});
    }

    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    console.error('Error fetching about profile:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch about profile' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const conn = await dbConnect();
    const body = await req.json();

    if (!conn) {
      return NextResponse.json({ success: true, profile: body, isMock: true });
    }

    let profile = await AboutProfile.findOne();
    if (!profile) {
      profile = await AboutProfile.create(body);
    } else {
      Object.assign(profile, body);
      await profile.save();
    }

    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    console.error('Error updating about profile:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to update about profile' },
      { status: 500 }
    );
  }
}
