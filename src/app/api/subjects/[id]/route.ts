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

// GET /api/subjects/[id] - Get a specific subject
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    const { id } = await params;
    await connectDB();
    const subject = await Subject.findOne({ _id: id, userId: user.id });
    
    if (!subject) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject not found' },
        { status: 404 }
      ));
    }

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
    });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error fetching subject:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to fetch subject' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}

// PUT /api/subjects/[id] - Update a subject
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    const { id } = await params;
    await connectDB();
    const body = await request.json();
    
    const { name, totalLectures, attendedLectures } = body;

    // Validate data
    if (name && name.trim() === '') {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject name cannot be empty' },
        { status: 400 }
      ));
    }

    if (attendedLectures !== undefined && totalLectures !== undefined && attendedLectures > totalLectures) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Attended lectures cannot exceed total lectures' },
        { status: 400 }
      ));
    }

    // Get current subject to compare names
    const currentSubject = await Subject.findOne({ _id: id, userId: user.id });
    if (!currentSubject) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject not found' },
        { status: 404 }
      ));
    }

    // Check if another subject with the same name exists for this user (only if name is being changed)
    if (name && name.trim().toLowerCase() !== currentSubject.name.toLowerCase()) {
      const existingSubject = await Subject.findOne({ 
        userId: user.id,
        name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
        _id: { $ne: id }
      });
      
      if (existingSubject) {
        return addCorsHeaders(NextResponse.json(
          { success: false, error: 'Another subject with this name already exists' },
          { status: 400 }
        ));
      }
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name.trim();
    if (totalLectures !== undefined) updateData.totalLectures = Math.max(0, parseInt(totalLectures) || 0);
    if (attendedLectures !== undefined) updateData.attendedLectures = Math.max(0, parseInt(attendedLectures) || 0);

    const subject = await Subject.findOneAndUpdate(
      { _id: id, userId: user.id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!subject) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject not found' },
        { status: 404 }
      ));
    }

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
    });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error updating subject:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to update subject' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}

// DELETE /api/subjects/[id] - Delete a subject
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    const { id } = await params;
    await connectDB();
    
    const subject = await Subject.findOneAndDelete({ _id: id, userId: user.id });

    if (!subject) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject not found' },
        { status: 404 }
      ));
    }

    const response = NextResponse.json({ 
      success: true, 
      message: 'Subject deleted successfully' 
    });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error deleting subject:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to delete subject' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}