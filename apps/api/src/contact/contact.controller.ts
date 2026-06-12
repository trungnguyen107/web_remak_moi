import { Controller, Post, Get, Patch, Body, Param, Query, HttpCode, HttpStatus, UseGuards, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ContactService } from './contact.service';
import { ContactDto, QuotationDto } from './dto/contact.dto';
import { AdminGuard } from '../auth/admin.guard';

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

  // ── Admin endpoints ────────────────────────────────────────────────────────
  @Get('admin/list')
  @UseGuards(AdminGuard)
  adminList(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('status') status?: string,
  ) {
    return this.contactService.adminList({ page, limit, status });
  }

  @Patch('admin/:id/status')
  @UseGuards(AdminGuard)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: string; replyMessage?: string },
  ) {
    return this.contactService.updateStatus(id, body);
  }
}
