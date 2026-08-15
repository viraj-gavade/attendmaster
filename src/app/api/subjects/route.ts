import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Subject } from '@/models';
import { getAuthenticatedUser, createAuthError } from '@/lib/auth-utils';

function addCorsHeaders(response: NextResponse) {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return response;
}

export async function OPTIONS(request: NextRequest) {
  return addCorsHeaders(new NextResponse(null, { status: 200 }));
}

// GET /api/subjects - Get all subjects for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    await connectDB();
    const subjects = await Subject.find({ userId: user.id }).sort({ createdAt: -1 });
    
    // Convert ObjectId to string for JSON serialization
    const serializedSubjects = subjects.map(subject => ({
      _id: subject._id.toString(),
      userId: subject.userId.toString(),
      name: subject.name,
      totalLectures: subject.totalLectures,
      attendedLectures: subject.attendedLectures,
      createdAt: subject.createdAt,
      updatedAt: subject.updatedAt
    }));
    
    const response = NextResponse.json({ 
      success: true, 
      data: serializedSubjects 
    });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error fetching subjects:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to fetch subjects' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}

// POST /api/subjects - Create a new subject for the authenticated user
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    await connectDB();
    const body = await request.json();
    
    const { name, totalLectures = 0, attendedLectures = 0 } = body;
    
    if (!name || name.trim() === '') {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject name is required' },
        { status: 400 }
      ));
    }

    if (attendedLectures > totalLectures) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Attended lectures cannot exceed total lectures' },
        { status: 400 }
      ));
    }

    // Check if subject already exists for this user
    const existingSubject = await Subject.findOne({ 
      userId: user.id,
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } 
    });
    
    if (existingSubject) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject already exists' },
        { status: 400 }
      ));
    }

    const subject = new Subject({
      userId: user.id,
      name: name.trim(),
      totalLectures: Math.max(0, parseInt(totalLectures) || 0),
      attendedLectures: Math.max(0, parseInt(attendedLectures) || 0)
    });

    await subject.save();

    const serializedSubject = {
      _id: subject._id.toString(),
      userId: subject.userId.toString(),
      name: subject.name,
      totalLectures: subject.totalLectures,
      attendedLectures: subject.attendedLectures,
      createdAt: subject.createdAt,
      updatedAt: subject.updatedAt
    };

    const response = NextResponse.json({ 
      success: true, 
      data: serializedSubject 
    }, { status: 201 });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error creating subject:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to create subject' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}