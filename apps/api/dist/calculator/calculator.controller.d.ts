import { CalculatorService } from './calculator.service';
export declare class CalculatorController {
    private readonly calculatorService;
    constructor(calculatorService: CalculatorService);
    estimate(area: number): Promise<{
        area: number;
        results: {
            material_name: any;
            material_code: any;
            unit: any;
            quantity: number;
            description: any;
        }[];
    }>;
}
