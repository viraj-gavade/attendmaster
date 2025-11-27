import { getServerSession } from 'next-auth';
import { NextRequest } from 'next/server';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function getAuthenticatedUser(request?: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    return null;
  }
  
  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name
  };
}

export function createAuthError(message: string = 'Authentication required') {
  return {
    success: false,
    error: message
  };
}