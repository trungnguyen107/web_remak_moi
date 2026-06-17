import { DatabaseService } from '../database/database.service';
import { Prisma } from '@prisma/client';
export declare class PagesService {
    private db;
    constructor(db: DatabaseService);
    findAll(): Promise<any>;
    findOne(id: number): Promise<any>;
    findBySlug(slug: string): Promise<any>;
    create(data: Prisma.pagesCreateInput): Promise<any>;
    update(id: number, data: Prisma.pagesUpdateInput): Promise<any>;
    remove(id: number): Promise<any>;
    updatePuckData(idOrSlug: number | string, puckData: any): Promise<any>;
}
