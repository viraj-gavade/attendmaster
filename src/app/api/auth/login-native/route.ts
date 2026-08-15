import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import { User } from '@/models';
import { signJwt } from '@/lib/jwt';

function addCorsHeaders(response: NextResponse) {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return response;
}

export async function OPTIONS(request: NextRequest) {
  return addCorsHeaders(new NextResponse(null, { status: 200 }));
}

export async function POST(request: NextRequest) {
  try {
    // Log request details for debugging
    console.log('Login request headers:', Object.fromEntries(request.headers.entries()));
    console.log('Login request method:', request.method);
    console.log('Login request URL:', request.url);
    
    let body;
    try {
      body = await request.json();
    } catch (e) {
      console.error('Failed to parse request body:', e);
      const response = NextResponse.json(
        { success: false, error: 'Invalid request format' },
        { status: 400 }
      );
      response.headers.set('Access-Control-Allow-Origin', '*');
      response.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
      response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      return response;
    }
    
    console.log('Login request body:', body);
    
    const { email, password } = body;

    if (!email || !password || email.trim() === '' || password.trim() === '') {
      console.log('Missing credentials - email:', email, 'password:', password ? '***' : 'missing');
      const response = NextResponse.json(
        { success: false, error: 'Please enter your email and password' },
        { status: 400 }
      );
      response.headers.set('Access-Control-Allow-Origin', '*');
      response.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
      response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      return response;
    }

    await connectDB();

    const user = await User.findOne({ email: (email as string).toLowerCase() });

    if (!user) {
      const response = NextResponse.json(
        { success: false, error: 'No user found with this email' },
        { status: 401 }
      );
      return addCorsHeaders(response);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      const response = NextResponse.json(
        { success: false, error: 'Invalid password' },
        { status: 401 }
      );
      return addCorsHeaders(response);
    }

    const token = await signJwt({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
      },
    });
    return addCorsHeaders(response);
  } catch (error: any) {
    console.error('Native login error:', error);
    const response = NextResponse.json(
      { success: false, error: error.message || 'Authentication failed' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}
