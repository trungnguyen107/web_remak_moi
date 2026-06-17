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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
const cache_manager_1 = require("@nestjs/cache-manager");
const SETTINGS_CACHE_KEY = 'system_settings_cache';
let SettingsService = class SettingsService {
    cache;
    constructor(cache) {
        this.cache = cache;
    }
    async getAllSettings() {
        const cached = await this.cache.get(SETTINGS_CACHE_KEY);
        if (cached)
            return cached;
        const rawSettings = await database_1.prisma.system_settings.findMany();
        const settingsObj = {};
        for (const s of rawSettings) {
            settingsObj[s.setting_key] = s.setting_value;
        }
        await this.cache.set(SETTINGS_CACHE_KEY, settingsObj, 60000);
        return settingsObj;
    }
    async getSetting(key) {
        const settings = await this.getAllSettings();
        return settings[key] ?? null;
    }
    async updateSettings(data) {
        const keys = Object.keys(data);
        await database_1.prisma.$transaction(keys.map(key => database_1.prisma.system_settings.upsert({
            where: { setting_key: key },
            update: { setting_value: data[key], updated_at: new Date() },
            create: {
                setting_key: key,
                setting_value: data[key],
                setting_type: 'string',
                description: `Auto-created setting for ${key}`,
            }
        })));
        await this.cache.del(SETTINGS_CACHE_KEY);
        return this.getAllSettings();
    }
};
exports.SettingsService = SettingsService;
exports.SettingsService = SettingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [Object])
], SettingsService);
//# sourceMappingURL=settings.service.js.map