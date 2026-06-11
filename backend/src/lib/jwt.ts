import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'remak-super-secret-jwt-key-2026';

export interface JwtPayload {
  sub: number;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export function signToken(payload: Omit<JwtPayload, 'iat' | 'exp'>, expiresIn: string) {
  return jwt.sign(payload, SECRET, { algorithm: 'HS256', expiresIn } as any);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET) as unknown as JwtPayload;
}
