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
}
