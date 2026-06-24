export declare class CalculatorService {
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
