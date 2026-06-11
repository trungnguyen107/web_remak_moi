"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CalculatorService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
let CalculatorService = class CalculatorService {
    async estimate(area) {
        const n = Number(area);
        if (!n || n <= 0 || !isFinite(n))
            throw new common_1.BadRequestException('Diện tích phải là số dương hợp lệ (m²)');
        const formulas = await database_1.prisma.material_formulas.findMany({
            where: { is_active: true },
        });
        const results = formulas.map((f) => ({
            material_name: f.material_name,
            material_code: f.material_code,
            unit: f.unit,
            quantity: Math.ceil(n * f.coefficient),
            description: f.description,
        }));
        return { area: n, results };
    }
};
exports.CalculatorService = CalculatorService;
exports.CalculatorService = CalculatorService = __decorate([
    (0, common_1.Injectable)()
], CalculatorService);
//# sourceMappingURL=calculator.service.js.map