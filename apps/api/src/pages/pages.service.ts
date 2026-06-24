import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { prisma } from '@remak/database';

@Injectable()
export class PagesService {
  constructor() {}

  async findAll() {
    return prisma.pages.findMany({
      orderBy: { created_at: 'desc' },
      include: { users: { select: { username: true, email: true, full_name: true } } }
    });
  }

  async findOne(id: number) {
    const page = await prisma.pages.findUnique({ where: { id } });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async findBySlug(slug: string) {
    const page = await prisma.pages.findUnique({ where: { slug } });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async create(data: any) {
    try {
      return await prisma.pages.create({ data });
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException(`Slug "${data.slug}" đã tồn tại. Vui lòng chọn slug khác.`);
      }
      throw e;
    }
  }

  async update(id: number, data: any) {
    try {
      return await prisma.pages.update({ where: { id }, data });
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException(`Slug "${data.slug}" đã tồn tại. Vui lòng chọn slug khác.`);
      }
      throw e;
    }
  }

  async remove(id: number) {
    return prisma.pages.delete({ where: { id } });
  }

  async updatePuckData(idOrSlug: number | string, puckData: any) {
    const isId = typeof idOrSlug === 'number' || !isNaN(Number(idOrSlug));

    if (isId) {
      const id = Number(idOrSlug);
      const existing = await prisma.pages.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException(`Page id=${id} không tồn tại`);
      const result = await prisma.pages.update({
        where: { id },
        data: { puck_data: puckData, updated_at: new Date() },
      });
      await this.syncHeaderFooterToSettings(puckData);
      return result;
    }

    const slug = String(idOrSlug);
    const DEFAULT_TITLES: Record<string, string> = { home: 'Trang chủ' };
    const result = await prisma.pages.upsert({
      where: { slug },
      update: { puck_data: puckData, updated_at: new Date() },
      create: {
        title: DEFAULT_TITLES[slug] ?? slug,
        slug,
        status: 'published',
        puck_data: puckData,
        meta_title: DEFAULT_TITLES[slug] ?? slug,
      },
    });
    await this.syncHeaderFooterToSettings(puckData);
    return result;
  }

  // Sync HeaderBlock & FooterBlock from any saved page to system_settings
  // so LayoutShell (global header/footer) stays up-to-date on all pages.
  private async syncHeaderFooterToSettings(puckData: any) {
    try {
      const content: any[] = Array.isArray(puckData?.content) ? puckData.content : [];
      const header = content.find((b: any) => b.type === 'HeaderBlock');
      const footer = content.find((b: any) => b.type === 'FooterBlock');
      if (!header && !footer) return;

      // Read current home_builder_data from system_settings key-value store
      const current = await prisma.system_settings.findUnique({
        where: { setting_key: 'home_builder_data' },
      });
      let builderData: any = { content: [], root: {} };
      if (current?.setting_value) {
        try { builderData = JSON.parse(current.setting_value); } catch {}
      }

      // Replace HeaderBlock/FooterBlock with the new ones, keep everything else
      const filtered = (builderData.content ?? []).filter(
        (b: any) => b.type !== 'HeaderBlock' && b.type !== 'FooterBlock',
      );
      builderData = {
        ...builderData,
        content: [
          ...(header ? [header] : []),
          ...filtered,
          ...(footer ? [footer] : []),
        ],
      };

      await prisma.system_settings.upsert({
        where: { setting_key: 'home_builder_data' },
        update: { setting_value: JSON.stringify(builderData), updated_at: new Date() },
        create: {
          setting_key: 'home_builder_data',
          setting_value: JSON.stringify(builderData),
          setting_type: 'json',
          description: 'Puck builder data for homepage layout',
        },
      });
    } catch { /* non-critical — builder save still succeeds */ }
  }
}
