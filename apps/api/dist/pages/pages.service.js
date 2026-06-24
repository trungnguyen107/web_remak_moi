"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PagesService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
let PagesService = class PagesService {
    constructor() { }
    async findAll() {
        return database_1.prisma.pages.findMany({
            orderBy: { created_at: 'desc' },
            include: { users: { select: { username: true, email: true, full_name: true } } }
        });
    }
    async findOne(id) {
        const page = await database_1.prisma.pages.findUnique({ where: { id } });
        if (!page)
            throw new common_1.NotFoundException('Page not found');
        return page;
    }
    async findBySlug(slug) {
        const page = await database_1.prisma.pages.findUnique({ where: { slug } });
        if (!page)
            throw new common_1.NotFoundException('Page not found');
        return page;
    }
    async create(data) {
        try {
            return await database_1.prisma.pages.create({ data });
        }
        catch (e) {
            if (e?.code === 'P2002') {
                throw new common_1.ConflictException(`Slug "${data.slug}" đã tồn tại. Vui lòng chọn slug khác.`);
            }
            throw e;
        }
    }
    async update(id, data) {
        try {
            return await database_1.prisma.pages.update({ where: { id }, data });
        }
        catch (e) {
            if (e?.code === 'P2002') {
                throw new common_1.ConflictException(`Slug "${data.slug}" đã tồn tại. Vui lòng chọn slug khác.`);
            }
            throw e;
        }
    }
    async remove(id) {
        return database_1.prisma.pages.delete({ where: { id } });
    }
    async updatePuckData(idOrSlug, puckData) {
        const isId = typeof idOrSlug === 'number' || !isNaN(Number(idOrSlug));
        if (isId) {
            const id = Number(idOrSlug);
            const existing = await database_1.prisma.pages.findUnique({ where: { id } });
            if (!existing)
                throw new common_1.NotFoundException(`Page id=${id} không tồn tại`);
            const result = await database_1.prisma.pages.update({
                where: { id },
                data: { puck_data: puckData, updated_at: new Date() },
            });
            await this.syncHeaderFooterToSettings(puckData);
            return result;
        }
        const slug = String(idOrSlug);
        const DEFAULT_TITLES = { home: 'Trang chủ' };
        const result = await database_1.prisma.pages.upsert({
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
    async syncHeaderFooterToSettings(puckData) {
        try {
            const content = Array.isArray(puckData?.content) ? puckData.content : [];
            const header = content.find((b) => b.type === 'HeaderBlock');
            const footer = content.find((b) => b.type === 'FooterBlock');
            if (!header && !footer)
                return;
            const current = await database_1.prisma.system_settings.findUnique({
                where: { setting_key: 'home_builder_data' },
            });
            let builderData = { content: [], root: {} };
            if (current?.setting_value) {
                try {
                    builderData = JSON.parse(current.setting_value);
                }
                catch { }
            }
            const filtered = (builderData.content ?? []).filter((b) => b.type !== 'HeaderBlock' && b.type !== 'FooterBlock');
            builderData = {
                ...builderData,
                content: [
                    ...(header ? [header] : []),
                    ...filtered,
                    ...(footer ? [footer] : []),
                ],
            };
            await database_1.prisma.system_settings.upsert({
                where: { setting_key: 'home_builder_data' },
                update: { setting_value: JSON.stringify(builderData), updated_at: new Date() },
                create: {
                    setting_key: 'home_builder_data',
                    setting_value: JSON.stringify(builderData),
                    setting_type: 'json',
                    description: 'Puck builder data for homepage layout',
                },
            });
        }
        catch { }
    }
};
exports.PagesService = PagesService;
exports.PagesService = PagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PagesService);
//# sourceMappingURL=pages.service.js.map