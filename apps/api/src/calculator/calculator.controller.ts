import { Controller, Post, Body } from '@nestjs/common';
import { CalculatorService } from './calculator.service';

/**
 * POST /api/calculator/estimate
 * Body: { area: number }
 */
@Controller('calculator')
export class CalculatorController {
  constructor(private readonly calculatorService: CalculatorService) {}

  @Post('estimate')
  async estimate(@Body('area') area: number) {
    return this.calculatorService.estimate(area);
  }
}
