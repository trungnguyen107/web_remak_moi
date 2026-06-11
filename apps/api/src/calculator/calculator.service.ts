import { Injectable, BadRequestException } from '@nestjs/common';
import { prisma } from '@remak/database';

@Injectable()
export class CalculatorService {
  async estimate(area: number) {
    const n = Number(area);
    if (!n || n <= 0 || !isFinite(n)) throw new BadRequestException('Diện tích phải là số dương hợp lệ (m²)');

    const formulas = await prisma.material_formulas.findMany({
      where: { is_active: true },
    });

    const results = formulas.map((f: any) => ({
      material_name: f.material_name,
      material_code: f.material_code,
      unit: f.unit,
      quantity: Math.ceil(n * f.coefficient),
      description: f.description,
    }));

    return { area: n, results };
  }
}
