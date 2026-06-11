import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ContactService } from './contact.service';
import { ContactDto, QuotationDto } from './dto/contact.dto';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  submitContact(@Body() body: ContactDto) {
    return this.contactService.submitContact(body);
  }

  @Post('quotation')
  @HttpCode(HttpStatus.OK)
  submitQuotation(@Body() body: QuotationDto) {
    return this.contactService.submitQuotation(body);
  }
}
