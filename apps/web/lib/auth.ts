import { jwtVerify, SignJWT } from 'jose';

// Secret key for JWT
const secretKey = process.env.JWT_SECRET || 'remak-super-secret-jwt-key-2026';
const key = new TextEncoder().encode(secretKey);

export async function encrypt(payload: any, expiresIn: string = '1d') {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(key);
}

export async function decrypt(input: string): Promise<any> {
  try {
    const { payload } = await jwtVerify(input, key, {
      algorithms: ['HS256'],
    });
    return payload;
  } catch (error) {
    return null;
  }
}
