import * as crypto from 'crypto';

export function randomToken(): string {
  return crypto.randomBytes(32).toString('hex'); // 64 chars, URL-safe
}

export function sha256(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}
