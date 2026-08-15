import { getServerSession } from 'next-auth';
import { NextRequest } from 'next/server';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { verifyJwt } from './jwt';

export async function getAuthenticatedUser(request?: NextRequest) {
  if (request) {
    const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
    console.log('Auth header:', authHeader ? 'present' : 'missing');
    if (authHeader) {
      const [scheme, token] = authHeader.split(' ');
      console.log('Auth scheme:', scheme);
      console.log('Token present:', !!token);
      if (scheme === 'Bearer' && token) {
        console.log('Attempting JWT verification...');
        const payload = await verifyJwt(token);
        console.log('JWT verification result:', payload ? 'success' : 'failed');
        if (payload && payload.id) {
          console.log('Authenticated user:', payload.id);
          return {
            id: String(payload.id),
            email: payload.email || '',
            name: payload.name || '',
          };
        }
      }
    }
  }

  try {
    const session = await getServerSession(authOptions);
    if (session && session.user) {
      return {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
      };
    }
  } catch (e) {
    // ignore session errors when using bearer auth
  }
  return null;
}

export function createAuthError(message: string = 'Authentication required') {
  return {
    success: false,
    error: message
  };
}