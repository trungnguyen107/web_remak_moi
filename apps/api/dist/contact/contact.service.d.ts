import { ContactDto, QuotationDto } from './dto/contact.dto';
import { ErpService } from '../erp/erp.service';
export declare class ContactService {
    private readonly erpService;
    constructor(erpService: ErpService);
    submitContact(dto: ContactDto): Promise<{
        success: boolean;
        id: number;
    }>;
    submitQuotation(dto: QuotationDto): Promise<{
        success: boolean;
        id: number;
        refCode: string;
    }>;
    adminList(opts: {
        page: number;
        limit: number;
        status?: string;
    }): Promise<{
        data: {
            id: any;
            name: any;
            email: any;
            phone: any;
            subject: any;
            message: any;
            status: any;
            priority: any;
            replyMessage: any;
            createdAt: any;
            repliedAt: any;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    updateStatus(id: number, data: {
        status: string;
        replyMessage?: string;
    }): Promise<{
        id: number;
        status: string | null;
    }>;
    private pushToErpAsync;
}
