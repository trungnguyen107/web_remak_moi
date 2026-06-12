import { ContactService } from './contact.service';
import { ContactDto, QuotationDto } from './dto/contact.dto';
export declare class ContactController {
    private readonly contactService;
    constructor(contactService: ContactService);
    submitContact(body: ContactDto): Promise<{
        success: boolean;
        id: any;
    }>;
    submitQuotation(body: QuotationDto): Promise<{
        success: boolean;
        id: any;
        refCode: string;
    }>;
    adminList(page: number, limit: number, status?: string): Promise<{
        data: any;
        meta: {
            total: any;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    updateStatus(id: number, body: {
        status: string;
        replyMessage?: string;
    }): Promise<{
        id: any;
        status: any;
    }>;
}
