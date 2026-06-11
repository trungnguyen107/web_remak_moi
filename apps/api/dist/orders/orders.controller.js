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
exports.OrdersController = void 0;
const common_1 = require("@nestjs/common");
const orders_service_1 = require("./orders.service");
const jwt_1 = require("@nestjs/jwt");
const jwt_guard_1 = require("../auth/jwt.guard");
const ADMIN_ROLES = ['admin', 'super_admin', 'manager', 'sales'];
function extractPayload(req, jwtService) {
    const auth = req.headers['authorization'];
    if (!auth?.startsWith('Bearer '))
        return null;
    try {
        return jwtService.verify(auth.slice(7));
    }
    catch {
        return null;
    }
}
let OrdersController = class OrdersController {
    ordersService;
    jwtService;
    constructor(ordersService, jwtService) {
        this.ordersService = ordersService;
        this.jwtService = jwtService;
    }
    async checkout(body, req) {
        const payload = extractPayload(req, this.jwtService);
        const userId = payload?.role === 'customer' ? Number(payload.sub) : undefined;
        return this.ordersService.checkout(body, userId);
    }
    async getOrders(req) {
        const payload = extractPayload(req, this.jwtService);
        if (!payload || !ADMIN_ROLES.includes(payload.role)) {
            throw new common_1.ForbiddenException('Không có quyền truy cập');
        }
        return this.ordersService.getOrders();
    }
    async getOrdersByEmail(email, req) {
        const payload = extractPayload(req, this.jwtService);
        if (payload?.role === 'customer' && payload.email !== email) {
            throw new common_1.ForbiddenException('Không có quyền xem đơn của người khác');
        }
        return this.ordersService.getOrdersByEmail(email);
    }
    async getOrderById(id, req) {
        const payload = extractPayload(req, this.jwtService);
        const order = await this.ordersService.getOrderById(parseInt(id, 10));
        if (payload?.role === 'customer' && order?.customer_email !== payload.email) {
            throw new common_1.ForbiddenException('Không có quyền');
        }
        return order;
    }
    async updateOrderStatus(id, body, req) {
        const payload = extractPayload(req, this.jwtService);
        if (!payload || !ADMIN_ROLES.includes(payload.role)) {
            throw new common_1.ForbiddenException('Không có quyền');
        }
        return this.ordersService.updateOrderStatus(parseInt(id, 10), body.status);
    }
    async updateOrderDetails(id, body, req) {
        const payload = extractPayload(req, this.jwtService);
        if (!payload || !ADMIN_ROLES.includes(payload.role)) {
            throw new common_1.ForbiddenException('Không có quyền');
        }
        return this.ordersService.updateOrderDetails(parseInt(id, 10), body);
    }
    async deleteOrder(id, req) {
        const payload = extractPayload(req, this.jwtService);
        if (!payload || !ADMIN_ROLES.includes(payload.role)) {
            throw new common_1.ForbiddenException('Không có quyền');
        }
        return this.ordersService.deleteOrder(parseInt(id, 10));
    }
    async cancelByCustomer(id, req) {
        const payload = extractPayload(req, this.jwtService);
        if (!payload?.email)
            throw new common_1.ForbiddenException('Unauthorized');
        return this.ordersService.cancelByCustomer(parseInt(id, 10), payload.email);
    }
};
exports.OrdersController = OrdersController;
__decorate([
    (0, common_1.Post)('checkout'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "checkout", null);
__decorate([
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getOrders", null);
__decorate([
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Get)('customer/:email'),
    __param(0, (0, common_1.Param)('email')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getOrdersByEmail", null);
__decorate([
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getOrderById", null);
__decorate([
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Patch)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "updateOrderStatus", null);
__decorate([
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "updateOrderDetails", null);
__decorate([
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "deleteOrder", null);
__decorate([
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Patch)(':id/cancel'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "cancelByCustomer", null);
exports.OrdersController = OrdersController = __decorate([
    (0, common_1.Controller)('orders'),
    __metadata("design:paramtypes", [orders_service_1.OrdersService,
        jwt_1.JwtService])
], OrdersController);
//# sourceMappingURL=orders.controller.js.map