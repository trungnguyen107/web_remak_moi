import { CategoriesService } from './categories.service';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    findAll(): Promise<any>;
    findOne(slug: string): Promise<any>;
    findProducts(slug: string, q?: string, page?: number, limit?: number): Promise<any>;
}
