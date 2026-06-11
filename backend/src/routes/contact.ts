import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

// POST /api/contact
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Thiếu thông tin bắt buộc: name, email, message' });
      return;
    }

    const record = await prisma.contactMessage.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject: subject || 'Liên hệ chung',
        message,
        status: 'new',
        priority: 'normal',
      },
    });

    res.json({ success: true, id: record.id });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/contact/quotation
router.post('/quotation', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, items, projectNote } = req.body;

    if (!name || !email || !items?.length) {
      res.status(400).json({ error: 'Thiếu thông tin bắt buộc: name, email, items[]' });
      return;
    }

    const refCode = `QT-${Date.now().toString().slice(-6)}`;
    const itemSummary = (items as any[])
      .map(
        (i: any) =>
          `• ${i.productName} × ${i.quantity}${i.unit ? ' ' + i.unit : ''}${i.note ? ' (' + i.note + ')' : ''}`,
      )
      .join('\n');

    const messageBody = [
      `YÊU CẦU BÁO GIÁ ${refCode}`,
      '',
      'Danh sách vật tư:',
      itemSummary,
      '',
      projectNote ? `Ghi chú dự án: ${projectNote}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const record = await prisma.contactMessage.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject: `Yêu cầu báo giá ${refCode}`,
        message: messageBody,
        status: 'new',
        priority: 'high',
      },
    });

    res.json({ success: true, id: record.id, refCode });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
