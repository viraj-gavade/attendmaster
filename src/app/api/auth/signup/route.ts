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
    await connectDB();
    const body = await request.json();
    
    const { name, email, password } = body;
    
    // Validation
    if (!name || !email || !password) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Name, email, and password are required' },
        { status: 400 }
      ));
    }

    if (name.trim().length < 2) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Name must be at least 2 characters long' },
        { status: 400 }
      ));
    }

    if (password.length < 6) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters long' },
        { status: 400 }
      ));
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Please enter a valid email address' },
        { status: 400 }
      ));
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    
    if (existingUser) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'User with this email already exists' },
        { status: 400 }
      ));
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create new user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash
    });

    await user.save();

    // Generate token for mobile app compatibility
    const token = await signJwt({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    // Return success with token for mobile clients
    const response = NextResponse.json({ 
      success: true, 
      message: 'Account created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    }, { status: 201 });
    return addCorsHeaders(response);
    
  } catch (error) {
    console.error('Signup error:', error);
    
    // Handle duplicate key error (in case index creation is slow)
    if ((error as any).code === 11000) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'User with this email already exists' },
        { status: 400 }
      ));
    }
    
    return addCorsHeaders(NextResponse.json(
      { success: false, error: 'Failed to create account. Please try again.' },
      { status: 500 }
    ));
  }
}