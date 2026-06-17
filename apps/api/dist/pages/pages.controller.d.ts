import { PagesService } from './pages.service';
import { Prisma } from '@prisma/client';
export declare class PagesController {
    private readonly pagesService;
    constructor(pagesService: PagesService);
    findAll(): Promise<any>;
    findOne(idOrSlug: string): Promise<any>;
    create(data: Prisma.pagesCreateInput): Promise<any>;
    update(id: string, data: Prisma.pagesUpdateInput): Promise<any>;
    remove(id: string): Promise<any>;
    updatePuckData(idOrSlug: string, data: any): Promise<any>;
}
