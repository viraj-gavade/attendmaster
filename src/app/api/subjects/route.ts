import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Subject } from '@/models';
import { getAuthenticatedUser, createAuthError } from '@/lib/auth-utils';

// GET /api/subjects - Get all subjects for the authenticated user
export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(createAuthError(), { status: 401 });
    }

    await connectDB();
    const subjects = await Subject.find({ userId: user.id }).sort({ createdAt: -1 });
    
    return NextResponse.json({ 
      success: true, 
      data: subjects 
    });
  } catch (error) {
    console.error('Error fetching subjects:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch subjects' },
      { status: 500 }
    );
  }
}

// POST /api/subjects - Create a new subject for the authenticated user
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(createAuthError(), { status: 401 });
    }

    await connectDB();
    const body = await request.json();
    
    const { name, totalLectures = 0, attendedLectures = 0 } = body;
    
    if (!name || name.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Subject name is required' },
        { status: 400 }
      );
    }

    if (attendedLectures > totalLectures) {
      return NextResponse.json(
        { success: false, error: 'Attended lectures cannot exceed total lectures' },
        { status: 400 }
      );
    }

    // Check if subject already exists for this user
    const existingSubject = await Subject.findOne({ 
      userId: user.id,
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } 
    });
    
    if (existingSubject) {
      return NextResponse.json(
        { success: false, error: 'Subject already exists' },
        { status: 400 }
      );
    }

    const subject = new Subject({
      userId: user.id,
      name: name.trim(),
      totalLectures: Math.max(0, parseInt(totalLectures) || 0),
      attendedLectures: Math.max(0, parseInt(attendedLectures) || 0)
    });

    await subject.save();

    return NextResponse.json({ 
      success: true, 
      data: subject 
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating subject:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create subject' },
      { status: 500 }
    );
  }
}