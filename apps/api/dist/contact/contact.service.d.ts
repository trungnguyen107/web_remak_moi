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
    private pushToErpAsync;
}
