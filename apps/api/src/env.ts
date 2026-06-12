import * as dotenv from 'dotenv';
import * as path from 'path';

// Load apps/api/.env before any module requires DATABASE_URL (PrismaClient singleton)
dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });
