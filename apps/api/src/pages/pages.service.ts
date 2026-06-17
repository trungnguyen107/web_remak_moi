import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class PagesService {
  constructor(private db: DatabaseService) {}

  async findAll() {
    return this.db.pages.findMany({
      orderBy: { created_at: 'desc' },
      include: { users: { select: { username: true, email: true, full_name: true } } }
    });
  }

  async findOne(id: number) {
    const page = await this.db.pages.findUnique({ where: { id } });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async findBySlug(slug: string) {
    const page = await this.db.pages.findUnique({ where: { slug } });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async create(data: Prisma.pagesCreateInput) {
    return this.db.pages.create({ data });
  }

  async update(id: number, data: Prisma.pagesUpdateInput) {
    return this.db.pages.update({ where: { id }, data });
  }

  async remove(id: number) {
    return this.db.pages.delete({ where: { id } });
  }

  async updatePuckData(idOrSlug: number | string, puckData: any) {
    const isId = typeof idOrSlug === 'number' || !isNaN(Number(idOrSlug));
    const whereClause = isId ? { id: Number(idOrSlug) } : { slug: String(idOrSlug) };
    
    return this.db.pages.update({
      where: whereClause as any,
      data: { puck_data: puckData }
    });
  }
}
