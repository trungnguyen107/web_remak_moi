import { ContactService } from './contact.service';
import { ContactDto, QuotationDto } from './dto/contact.dto';
export declare class ContactController {
    private readonly contactService;
    constructor(contactService: ContactService);
    submitContact(body: ContactDto): Promise<{
        success: boolean;
        id: number;
    }>;
    submitQuotation(body: QuotationDto): Promise<{
        success: boolean;
        id: number;
        refCode: string;
    }>;
    adminList(page: number, limit: number, status?: string): Promise<{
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
    updateStatus(id: number, body: {
        status: string;
        replyMessage?: string;
    }): Promise<{
        id: number;
        status: string | null;
    }>;
}
