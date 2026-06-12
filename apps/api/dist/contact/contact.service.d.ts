import { ContactDto, QuotationDto } from './dto/contact.dto';
import { ErpService } from '../erp/erp.service';
export declare class ContactService {
    private readonly erpService;
    constructor(erpService: ErpService);
    submitContact(dto: ContactDto): Promise<{
        success: boolean;
        id: any;
    }>;
    submitQuotation(dto: QuotationDto): Promise<{
        success: boolean;
        id: any;
        refCode: string;
    }>;
    adminList(opts: {
        page: number;
        limit: number;
        status?: string;
    }): Promise<{
        data: any;
        meta: {
            total: any;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    updateStatus(id: number, data: {
        status: string;
        replyMessage?: string;
    }): Promise<{
        id: any;
        status: any;
    }>;
    private pushToErpAsync;
}
