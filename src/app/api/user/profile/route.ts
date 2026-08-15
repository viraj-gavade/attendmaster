import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { User } from '@/models';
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

// GET /api/user/profile - Get current user profile
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    await connectDB();
    
    // Get full user details from database
    const fullUser = await User.findById(user.id);
    
    if (!fullUser) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      ));
    }

    const response = NextResponse.json({ 
      success: true, 
      data: {
        id: fullUser._id.toString(),
        name: fullUser.name,
        email: fullUser.email,
        createdAt: fullUser.createdAt,
        updatedAt: fullUser.updatedAt
      }
    });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to fetch user profile' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}
