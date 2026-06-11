import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { signToken } from '../lib/jwt';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/auth/login/customer
router.post('/login/customer', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
      return;
    }

    const customer = await prisma.customer.findUnique({ where: { email } });
    if (!customer || !customer.isActive) {
      res.status(401).json({ error: 'Tài khoản không tồn tại hoặc đã bị khóa' });
      return;
    }

    if (customer.passwordHash) {
      const valid = await bcrypt.compare(password, customer.passwordHash);
      if (!valid) {
        res.status(401).json({ error: 'Sai mật khẩu' });
        return;
      }
    }

    await prisma.customer.update({
      where: { id: customer.id },
      data: { updatedAt: new Date() },
    });

    const token = signToken(
      { sub: customer.id, email: customer.email, role: 'customer' },
      '7d',
    );

    res.json({
      token,
      user: {
        id: customer.id,
        email: customer.email,
        fullName: customer.fullName,
        phone: customer.phone,
        role: 'customer',
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login/admin
router.post('/login/admin', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Tài khoản Admin không tồn tại hoặc bị khóa' });
      return;
    }

    if (user.passwordHash) {
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        res.status(401).json({ error: 'Sai mật khẩu' });
        return;
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signToken(
      { sub: user.id, email: user.email, role: user.role?.code || 'admin' },
      '1d',
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role?.name || 'admin',
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, fullName, phone } = req.body;
    if (!email || !password || !fullName) {
      res.status(400).json({ error: 'Email, mật khẩu và họ tên là bắt buộc' });
      return;
    }

    const existing = await prisma.customer.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: 'Email này đã được đăng ký' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const customer = await prisma.customer.create({
      data: {
        email,
        passwordHash,
        fullName,
        phone: phone || null,
        isActive: true,
      },
    });

    const token = signToken(
      { sub: customer.id, email: customer.email, role: 'customer' },
      '7d',
    );

    res.status(201).json({
      token,
      user: {
        id: customer.id,
        email: customer.email,
        fullName: customer.fullName,
        phone: customer.phone,
        role: 'customer',
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me  (protected)
router.get('/me', requireAuth, (req: AuthRequest, res: Response) => {
  res.json(req.user);
});

export default router;
