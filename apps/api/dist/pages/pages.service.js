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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PagesService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let PagesService = class PagesService {
    db;
    constructor(db) {
        this.db = db;
    }
    async findAll() {
        return this.db.pages.findMany({
            orderBy: { created_at: 'desc' },
            include: { users: { select: { username: true, email: true, full_name: true } } }
        });
    }
    async findOne(id) {
        const page = await this.db.pages.findUnique({ where: { id } });
        if (!page)
            throw new common_1.NotFoundException('Page not found');
        return page;
    }
    async findBySlug(slug) {
        const page = await this.db.pages.findUnique({ where: { slug } });
        if (!page)
            throw new common_1.NotFoundException('Page not found');
        return page;
    }
    async create(data) {
        return this.db.pages.create({ data });
    }
    async update(id, data) {
        return this.db.pages.update({ where: { id }, data });
    }
    async remove(id) {
        return this.db.pages.delete({ where: { id } });
    }
    async updatePuckData(idOrSlug, puckData) {
        const isId = typeof idOrSlug === 'number' || !isNaN(Number(idOrSlug));
        const whereClause = isId ? { id: Number(idOrSlug) } : { slug: String(idOrSlug) };
        return this.db.pages.update({
            where: whereClause,
            data: { puck_data: puckData }
        });
    }
};
exports.PagesService = PagesService;
exports.PagesService = PagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof database_service_1.DatabaseService !== "undefined" && database_service_1.DatabaseService) === "function" ? _a : Object])
], PagesService);
//# sourceMappingURL=pages.service.js.map