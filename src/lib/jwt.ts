import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

const SECRET = process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'viraj-attendmaster-super-secret-key-2024-change-me-in-prod-abc123xyz';
console.log('JWT Secret being used:', SECRET ? 'present' : 'missing');
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

function base64UrlEncode(data: Buffer): string {
  return data
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str: string): Buffer {
  const padded = str + '='.repeat((4 - (str.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

function sign(payload: Record<string, any>): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + Math.floor(TTL_MS / 1000),
    jti: randomBytes(8).toString('hex'),
  };
  const headerPart = base64UrlEncode(Buffer.from(JSON.stringify(header), 'utf8'));
  const payloadPart = base64UrlEncode(Buffer.from(JSON.stringify(fullPayload), 'utf8'));
  const signingInput = `${headerPart}.${payloadPart}`;
  const signature = createHmac('sha256', SECRET).update(signingInput).digest();
  const signaturePart = base64UrlEncode(signature);
  return `${signingInput}.${signaturePart}`;
}

function verify(token: string): { payload: Record<string, any> } | null {
  try {
    const [headerPart, payloadPart, signaturePart] = token.split('.');
    if (!headerPart || !payloadPart || !signaturePart) {
      console.log('JWT verification failed: Invalid token format');
      return null;
    }

    const signingInput = `${headerPart}.${payloadPart}`;
    const expected = createHmac('sha256', SECRET).update(signingInput).digest();
    const actual = base64UrlDecode(signaturePart);

    if (expected.length !== actual.length) {
      console.log('JWT verification failed: Signature length mismatch');
      return null;
    }
    if (!timingSafeEqual(expected, actual)) {
      console.log('JWT verification failed: Invalid signature');
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(payloadPart).toString('utf8'));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      console.log('JWT verification failed: Token expired');
      return null;
    }
    console.log('JWT verification successful for user:', payload.id);
    return { payload };
  } catch (e) {
    console.log('JWT verification error:', e);
    return null;
  }
}

export async function signJwt(payload: Record<string, any>): Promise<string> {
  return sign(payload);
}

export async function verifyJwt(token: string): Promise<Record<string, any> | null> {
  const result = verify(token);
  return result ? result.payload : null;
}
