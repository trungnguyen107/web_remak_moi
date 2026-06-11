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
exports.ErpController = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const erp_service_1 = require("./erp.service");
const price_sync_dto_1 = require("./dto/price-sync.dto");
let ErpController = class ErpController {
    erpService;
    config;
    constructor(erpService, config) {
        this.erpService = erpService;
        this.config = config;
    }
    async syncPrices(key, body) {
        const syncKey = this.config.get('ERP_SYNC_KEY');
        if (!syncKey || key !== syncKey) {
            throw new common_1.UnauthorizedException('X-ERP-Key không hợp lệ');
        }
        return this.erpService.syncPrices(body);
    }
};
exports.ErpController = ErpController;
__decorate([
    (0, common_1.Post)('prices'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Headers)('x-erp-key')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, price_sync_dto_1.PriceSyncDto]),
    __metadata("design:returntype", Promise)
], ErpController.prototype, "syncPrices", null);
exports.ErpController = ErpController = __decorate([
    (0, common_1.Controller)('sync'),
    __metadata("design:paramtypes", [erp_service_1.ErpService,
        config_1.ConfigService])
], ErpController);
//# sourceMappingURL=erp.controller.js.map